const { models, resetDatabase, closeDatabase, createUser, tokenFor } = require('./helpers/testDatabase');
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');
const request = require('supertest');
const { io } = require('socket.io-client');
const SocketServer = require('../src/socket/socketServer');
const messageRoutes = require('../src/modules/messages/routes/messageRoutes');
const errorHandler = require('../src/middleware/errorHandler');
const logger = require('../src/config/logger');

const REFUSAL = 'You can only message this user after your coach request is accepted.';
const UNKNOWN_USER = { id: '00000000-0000-4000-8000-000000000000' };
// Multipart and base64 uploads are stored in different folders
const UPLOAD_FOLDERS = ['../uploads/messages', '../src/uploads/messages'].map((folder) => path.join(__dirname, folder));

let app;
let socketServer;
let serverUrl;
let client;
let coach;
let stranger;
let admin;
const openSockets = [];

const nextEvent = (socket, event) => new Promise((resolve) => socket.once(event, resolve));

const connect = async (user) => {
  const socket = io(serverUrl, { auth: { token: tokenFor(user) }, transports: ['websocket'], forceNew: true });
  openSockets.push(socket);
  await new Promise((resolve, reject) => {
    socket.once('connect', resolve);
    socket.once('connect_error', reject);
  });
  return socket;
};

const sendOverSocket = (socket, receiver, content) =>
  socket.emit('sendMessage', { receiverId: receiver.id, content, messageType: 'text' });

const postMessage = (sender) =>
  request(app).post('/api/messages/send').set('Authorization', `Bearer ${tokenFor(sender)}`);

const storedFiles = () =>
  UPLOAD_FOLDERS.flatMap((folder) => (fs.existsSync(folder) ? fs.readdirSync(folder) : [])).sort();

beforeAll(async () => {
  await resetDatabase();
  client = await createUser('Client', 'client');
  coach = await createUser('Coach', 'coach');
  stranger = await createUser('Stranger', 'client');
  admin = await createUser('Admin', 'admin');
  await models.CoachRequest.create({ client_id: client.id, coach_id: coach.id, status: 'accepted' });

  app = express();
  app.use(express.json());
  app.use('/api/messages', messageRoutes);
  app.use(errorHandler);

  const server = http.createServer(app);
  socketServer = new SocketServer(server);
  app.socketServer = socketServer;
  await new Promise((resolve) => server.listen(0, resolve));
  serverUrl = `http://127.0.0.1:${server.address().port}`;
});

afterEach(() => openSockets.splice(0).forEach((socket) => socket.disconnect()));

afterAll(async () => {
  await new Promise((resolve) => socketServer.getIO().close(resolve));
  await closeDatabase();
});

test('a text message sent over the socket reaches the receiver as newMessage', async () => {
  const sender = await connect(client);
  const receiver = await connect(coach);
  const received = nextEvent(receiver, 'newMessage');

  sendOverSocket(sender, coach, 'Hello coach');

  expect((await received).content).toBe('Hello coach');
});

test('a message sent through REST arrives with the same fields as one sent over the socket', async () => {
  const sender = await connect(client);
  const receiver = await connect(coach);
  const fromSocket = nextEvent(receiver, 'newMessage');
  sendOverSocket(sender, coach, 'Over the socket');
  const socketKeys = Object.keys(await fromSocket).sort();
  const fromRest = nextEvent(receiver, 'newMessage');

  await request(app)
    .post('/api/messages/send')
    .set('Authorization', `Bearer ${tokenFor(client)}`)
    .send({ receiverId: coach.id, content: 'Over REST' })
    .expect(201);

  expect(Object.keys(await fromRest).sort()).toEqual(socketKeys);
});

test('both devices of a receiver who is signed in twice get the message', async () => {
  const sender = await connect(client);
  const devices = [await connect(coach), await connect(coach)];
  const received = Promise.all(devices.map((device) => nextEvent(device, 'newMessage')));

  sendOverSocket(sender, coach, 'To every device');

  expect((await received).map((message) => message.content)).toEqual(['To every device', 'To every device']);
});

test('a client without an accepted coach request is refused and the coach gets nothing', async () => {
  const sender = await connect(stranger);
  const allowedSender = await connect(admin);
  const receiver = await connect(coach);
  const coachInbox = [];
  receiver.on('newMessage', (message) => coachInbox.push(message.content));
  const refusal = nextEvent(sender, 'messageError');

  sendOverSocket(sender, coach, 'Let me in');
  const { error } = await refusal;
  const marker = nextEvent(receiver, 'newMessage');
  sendOverSocket(allowedSender, coach, 'Marker');
  await marker;

  expect({ error, coachInbox }).toEqual({
    error: 'You can only message this user after your coach request is accepted.',
    coachInbox: ['Marker']
  });
});

test('every message event over the socket carries the saved message', async () => {
  const sender = await connect(client);
  const receiver = await connect(coach);
  const events = Promise.all([
    nextEvent(sender, 'messageSent'),
    nextEvent(receiver, 'messageReceived'),
    nextEvent(receiver, 'newMessage')
  ]);
  const attachment = { fileUrl: '/uploads/messages/plan.pdf', fileName: 'plan.pdf', fileSize: 12 };

  sender.emit('sendMessage', { receiverId: coach.id, content: 'My plan', messageType: 'file', ...attachment });

  const seen = (await events).map((message) => ({
    fileUrl: message.file_url,
    fileName: message.file_name,
    fileSize: message.file_size,
    senderName: message.sender.name
  }));
  expect(seen).toEqual(Array(3).fill({ ...attachment, senderName: 'Client' }));
});

test('an unknown receiver is reported over the socket', async () => {
  const sender = await connect(client);
  const refusal = nextEvent(sender, 'messageError');

  sendOverSocket(sender, UNKNOWN_USER, 'Anyone there');

  expect((await refusal).error).toBe('Receiver not found');
});

test('an unknown receiver gets 404 over REST', async () => {
  await postMessage(client).send({ receiverId: UNKNOWN_USER.id, content: 'Anyone there' }).expect(404);
});

test('a client without an accepted coach request gets 403 over REST', async () => {
  const response = await postMessage(stranger).send({ receiverId: coach.id, content: 'Let me in' });

  expect({ status: response.status, error: response.body.error }).toEqual({ status: 403, error: REFUSAL });
});

test('a refused REST message with a base64 file writes no file', async () => {
  const filesBefore = storedFiles();
  const file = { data: Buffer.from('attachment').toString('base64'), name: 'photo.jpg', type: 'image/jpeg' };

  await postMessage(stranger).send({ receiverId: coach.id, content: 'A photo', file });

  expect(storedFiles()).toEqual(filesBefore);
});

test('a refused REST file upload leaves no file behind', async () => {
  const filesBefore = storedFiles();

  await postMessage(stranger)
    .field('receiverId', coach.id)
    .field('content', 'A photo')
    .attach('file', Buffer.from('attachment'), { filename: 'photo.png', contentType: 'image/png' });

  expect(storedFiles()).toEqual(filesBefore);
});

test('a refused REST message does not put its text into the log', async () => {
  const logged = ['error', 'warn', 'info'].map((level) => jest.spyOn(logger, level));

  await postMessage(stranger).send({ receiverId: coach.id, content: 'Private words' });

  const entries = JSON.stringify(logged.flatMap((spy) => spy.mock.calls));
  logged.forEach((spy) => spy.mockRestore());
  expect(entries).not.toContain('Private words');
});

test('a coach can send over REST to a client whose request was accepted', async () => {
  await postMessage(coach).send({ receiverId: client.id, content: 'See you Monday' }).expect(201);
});
