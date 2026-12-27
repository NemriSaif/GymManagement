const {
  sequelize, models, resetDatabase, closeDatabase, createUser, tokenFor
} = require('./helpers/testDatabase');

jest.mock('../src/services/EmailService', () => ({ sendEmail: jest.fn() }));

const express = require('express');
const request = require('supertest');
const bookingRoutes = require('../src/modules/bookings/routes/bookingRoutes');
const errorHandler = require('../src/middleware/errorHandler');
const Waitlist = require('../src/modules/bookings/models/Waitlist');
const CourseInstance = require('../src/modules/courses/models/CourseInstance');
const CourseTemplate = require('../src/modules/courses/models/CourseTemplate');
const EmailService = require('../src/services/EmailService');
const logger = require('../src/config/logger');
const { processExpiredReservations } = require('../src/modules/bookings/services/waitlistReservationJob');

const { Course, Booking } = models;

const app = express();
app.use(express.json());
app.use('/api/bookings', bookingRoutes);
app.use(errorHandler);

const TOMORROW = new Date(Date.now() + 24 * 60 * 60 * 1000);
const TOMORROW_END = new Date(TOMORROW.getTime() + 60 * 60 * 1000);
const PARALLEL_REQUESTS = 10;
const ONE_WINNER = [201, ...Array(PARALLEL_REQUESTS - 1).fill(409)];

// One server for the whole file: a new one per request can hang up a reused connection
const server = app.listen(0);
let coach;

beforeEach(async() => {
  await resetDatabase();
  EmailService.sendEmail.mockReset();
  coach = await createUser('Coach', 'coach');
});

afterAll(async() => {
  server.close();
  await closeDatabase();
});

const post = (user, path) =>
  request(server).post(`/api/bookings${path}`).set('Authorization', `Bearer ${tokenFor(user)}`);

const book = (user, course) => post(user, `/${course.id}`);
const cancel = (user, booking) => post(user, `/${booking.id}/cancel`);
const join = (user, course) => post(user, `/waitlist/${course.id}`);

const createCourse = (capacity) => Course.create({
  title: 'Morning Yoga',
  coach_id: coach.id,
  start_time: TOMORROW,
  end_time: TOMORROW_END,
  capacity
});

const createInstance = async(capacity) => {
  const template = await CourseTemplate.create({
    title: 'Weekly Yoga',
    coach_id: coach.id,
    duration_minutes: 60,
    capacity,
    start_time: '10:00:00'
  });
  return CourseInstance.create({ template_id: template.id, start_time: TOMORROW, end_time: TOMORROW_END });
};

const createUsers = (count) =>
  Promise.all(Array.from({ length: count }, (_, index) => createUser(`Client ${index}`)));

const bookedBy = async(user, course) => (await book(user, course).expect(201)).body.data;

const queue = async(course, ...users) => {
  for (const [position, user] of users.entries()) {
    const joinedAt = new Date(Date.now() - (users.length - position) * 1000);
    await Waitlist.create({ user_id: user.id, course_id: course.id, joined_at: joinedAt });
  }
};

// A full course, with the people in "waiting" on its list, whose only place was just cancelled.
const freeOnePlace = async(...waiting) => {
  const holder = await createUser('Holder');
  const course = await createCourse(1);
  const booking = await bookedBy(holder, course);
  await queue(course, ...waiting);
  await cancel(holder, booking).expect(200);
  return course;
};

const expireReservation = (user) =>
  Waitlist.update({ reservation_expires_at: new Date(Date.now() - 1000) }, { where: { user_id: user.id } });

const emailedAddresses = () => EmailService.sendEmail.mock.calls.map(([mail]) => mail.to);

const sortedStatuses = (responses) => responses.map((response) => response.status).sort();

const placesLeft = async(course) => (await Course.findByPk(course.id)).capacity;

test('only one of ten people gets the last place of a course', async() => {
  const clients = await createUsers(PARALLEL_REQUESTS);
  const course = await createCourse(1);

  const responses = await Promise.all(clients.map((client) => book(client, course)));

  expect({ statuses: sortedStatuses(responses), placesLeft: await placesLeft(course) })
    .toEqual({ statuses: ONE_WINNER, placesLeft: 0 });
});

test('only one of ten people gets the last place of a course instance', async() => {
  const clients = await createUsers(PARALLEL_REQUESTS);
  const instance = await createInstance(1);

  const responses = await Promise.all(clients.map((client) => post(client, `/instance/${instance.id}`)));

  const booked = await Booking.count({ where: { course_instance_id: instance.id, status: 'confirmed' } });
  expect({ statuses: sortedStatuses(responses), booked }).toEqual({ statuses: ONE_WINNER, booked: 1 });
});

test('cancelling one booking ten times at once frees exactly one place', async() => {
  const client = await createUser('Client');
  const course = await createCourse(2);
  const booking = await bookedBy(client, course);

  await Promise.all(Array.from({ length: PARALLEL_REQUESTS }, () => cancel(client, booking)));

  expect(await placesLeft(course)).toBe(2);
});

test('booking again ten times at once after cancelling uses one place', async() => {
  const client = await createUser('Client');
  const course = await createCourse(3);
  const booking = await bookedBy(client, course);
  await cancel(client, booking).expect(200);

  const responses = await Promise.all(Array.from({ length: PARALLEL_REQUESTS }, () => book(client, course)));

  expect({ statuses: sortedStatuses(responses), placesLeft: await placesLeft(course) })
    .toEqual({ statuses: ONE_WINNER, placesLeft: 2 });
});

test('a course instance booking can still be cancelled by its id', async() => {
  const client = await createUser('Client');
  const instance = await createInstance(1);
  const booked = await post(client, `/instance/${instance.id}`).expect(201);

  const response = await cancel(client, booked.body.data);

  expect(response.status).toBe(200);
});

test('an unclaimed place moves down the list and each person is emailed once', async() => {
  const [first, second, third] = await createUsers(3);
  await freeOnePlace(first, second, third);

  await expireReservation(first);
  await processExpiredReservations();
  await expireReservation(second);
  await processExpiredReservations();

  expect(emailedAddresses()).toEqual([first.email, second.email, third.email]);
});

test('the second person with a reserved place can book it', async() => {
  const [holderOne, holderTwo, first, second] = await createUsers(4);
  const course = await createCourse(2);
  const bookingOne = await bookedBy(holderOne, course);
  const bookingTwo = await bookedBy(holderTwo, course);
  await queue(course, first, second);
  await cancel(holderOne, bookingOne).expect(200);
  await cancel(holderTwo, bookingTwo).expect(200);

  const response = await book(second, course);

  expect(response.status).toBe(201);
});

test('someone who is not on the list is refused a reserved place', async() => {
  const [waiting, stranger] = await createUsers(2);
  const course = await freeOnePlace(waiting);

  const response = await book(stranger, course);

  expect(response.status).toBe(409);
});

test('a place nobody on the list claimed is free for everyone without more emails', async() => {
  const [waiting, stranger] = await createUsers(2);
  const course = await freeOnePlace(waiting);
  await expireReservation(waiting);
  await processExpiredReservations();

  const response = await book(stranger, course);

  expect({ status: response.status, emails: emailedAddresses() })
    .toEqual({ status: 201, emails: [waiting.email] });
});

test('someone can join the list while the only free place is reserved', async() => {
  const [waiting, late] = await createUsers(2);
  const course = await freeOnePlace(waiting);

  const response = await join(late, course);

  expect(response.status).toBe(201);
});

test('joining the list ten times at once creates one entry', async() => {
  const [holder, client] = await createUsers(2);
  const course = await createCourse(1);
  await bookedBy(holder, course);

  const responses = await Promise.all(Array.from({ length: PARALLEL_REQUESTS }, () => join(client, course)));

  const entries = await Waitlist.count({ where: { user_id: client.id } });
  expect({ statuses: sortedStatuses(responses), entries }).toEqual({ statuses: ONE_WINNER, entries: 1 });
});

test('a failing email does not turn a cancellation into an error', async() => {
  const [holder, waiting] = await createUsers(2);
  const course = await createCourse(1);
  const booking = await bookedBy(holder, course);
  await queue(course, waiting);
  EmailService.sendEmail.mockRejectedValue(new Error('SMTP down'));

  const response = await cancel(holder, booking);

  expect(response.status).toBe(200);
});

test('a failing email is logged with its error code', async() => {
  const waiting = await createUser('Waiting');
  EmailService.sendEmail.mockRejectedValue(Object.assign(new Error('SMTP down'), { code: 'ECONNECTION' }));
  const logError = jest.spyOn(logger, 'error');

  await freeOnePlace(waiting);

  const [, details] = logError.mock.calls[0];
  logError.mockRestore();
  expect(details.code).toBe('ECONNECTION');
});

test('the reservation is saved before the email is sent', async() => {
  const waiting = await createUser('Waiting');
  let reservationSeenByOthers;
  EmailService.sendEmail.mockImplementation(async() => {
    const [entry] = await sequelize.query(
      'SELECT reservation_expires_at FROM waitlists WHERE user_id = :userId',
      { replacements: { userId: waiting.id }, type: sequelize.QueryTypes.SELECT }
    );
    reservationSeenByOthers = entry.reservation_expires_at;
  });

  await freeOnePlace(waiting);

  expect(reservationSeenByOthers).toEqual(expect.any(Date));
});
