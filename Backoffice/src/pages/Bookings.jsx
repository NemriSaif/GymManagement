import React from 'react';
import Card from '../components/ui/Card';

const Bookings = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
      </div>
      
      <Card>
        <Card.Header>
          <Card.Title>Booking Management</Card.Title>
        </Card.Header>
        <Card.Content>
          <p className="text-gray-600">Booking management functionality coming soon...</p>
        </Card.Content>
      </Card>
    </div>
  );
};

export default Bookings;
