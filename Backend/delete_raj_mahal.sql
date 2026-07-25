USE meroghar;

-- Temporarily disable foreign key checks
SET FOREIGN_KEY_CHECKS = 0;

-- Delete dependencies for raj mahal
DELETE FROM payments WHERE booking_id IN (SELECT id FROM bookings WHERE property_id IN (SELECT id FROM properties WHERE title = 'raj mahal'));
DELETE FROM invoices WHERE booking_id IN (SELECT id FROM bookings WHERE property_id IN (SELECT id FROM properties WHERE title = 'raj mahal'));
DELETE FROM bookings WHERE property_id IN (SELECT id FROM properties WHERE title = 'raj mahal');
DELETE FROM tour_requests WHERE property_id IN (SELECT id FROM properties WHERE title = 'raj mahal');
DELETE FROM property_images WHERE property_id IN (SELECT id FROM properties WHERE title = 'raj mahal');
DELETE FROM complaints WHERE property_id IN (SELECT id FROM properties WHERE title = 'raj mahal');
DELETE FROM messages WHERE property_id IN (SELECT id FROM properties WHERE title = 'raj mahal');

-- Finally delete the raj mahal properties
DELETE FROM properties WHERE title = 'raj mahal';

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;
