-- Add 3 courses and 3 events for February 2026

-- First, get a coach ID (we'll use one of the existing coaches)
DO $$
DECLARE
    v_coach_id UUID;
    v_template1_id UUID := gen_random_uuid();
    v_template2_id UUID := gen_random_uuid();
    v_template3_id UUID := gen_random_uuid();
BEGIN
    -- Get a coach ID
    SELECT id INTO v_coach_id FROM users WHERE role = 'coach' LIMIT 1;
    
    -- Insert Course 1: Morning Power Yoga
    INSERT INTO course_templates (
        id, title, description, category, banner_url, capacity, 
        duration_minutes, coach_id, gender, is_recurring, start_time, 
        is_active, created_at, updated_at
    ) VALUES (
        v_template1_id,
        'Morning Power Yoga',
        'Start your day with an energizing yoga session focused on strength and flexibility. Perfect for all levels.',
        'yoga',
        'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800',
        15,
        60,
        v_coach_id,
        'mixte',
        false,
        '07:00:00',
        true,
        NOW(),
        NOW()
    );
    
    -- Course 1 Instance
    INSERT INTO course_instances (
        id, template_id, start_time, end_time, status, created_at, updated_at
    ) VALUES (
        gen_random_uuid(),
        v_template1_id,
        '2026-02-05 07:00:00',
        '2026-02-05 08:00:00',
        'scheduled',
        NOW(),
        NOW()
    );
    
    -- Insert Course 2: HIIT Cardio Blast
    INSERT INTO course_templates (
        id, title, description, category, banner_url, capacity, 
        duration_minutes, coach_id, gender, is_recurring, start_time, 
        is_active, created_at, updated_at
    ) VALUES (
        v_template2_id,
        'HIIT Cardio Blast',
        'High-intensity interval training designed to burn calories and boost metabolism. Get ready to sweat!',
        'cardio',
        'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800',
        20,
        45,
        v_coach_id,
        'mixte',
        false,
        '18:00:00',
        true,
        NOW(),
        NOW()
    );
    
    -- Course 2 Instance
    INSERT INTO course_instances (
        id, template_id, start_time, end_time, status, created_at, updated_at
    ) VALUES (
        gen_random_uuid(),
        v_template2_id,
        '2026-02-10 18:00:00',
        '2026-02-10 18:45:00',
        'scheduled',
        NOW(),
        NOW()
    );
    
    -- Insert Course 3: Strength & Conditioning
    INSERT INTO course_templates (
        id, title, description, category, banner_url, capacity, 
        duration_minutes, coach_id, gender, is_recurring, start_time, 
        is_active, created_at, updated_at
    ) VALUES (
        v_template3_id,
        'Strength & Conditioning',
        'Build muscle and increase strength with our comprehensive weight training program. Includes proper form guidance.',
        'strength',
        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800',
        12,
        75,
        v_coach_id,
        'mixte',
        false,
        '10:00:00',
        true,
        NOW(),
        NOW()
    );
    
    -- Course 3 Instance
    INSERT INTO course_instances (
        id, template_id, start_time, end_time, status, created_at, updated_at
    ) VALUES (
        gen_random_uuid(),
        v_template3_id,
        '2026-02-15 10:00:00',
        '2026-02-15 11:15:00',
        'scheduled',
        NOW(),
        NOW()
    );
    
    -- Insert Events
    INSERT INTO events (
        id, title, description, event_date, location, banner_url,
        max_attendees, current_attendees, status, created_at, updated_at
    ) VALUES 
    (
        gen_random_uuid(),
        'Valentine''s Couples Workout',
        'Celebrate Valentine''s Day with a fun partner workout! Bring your significant other, friend, or family member for a special couples training session.',
        '2026-02-14 10:00:00',
        'Main Gym Floor',
        'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800',
        30,
        0,
        'published',
        NOW(),
        NOW()
    ),
    (
        gen_random_uuid(),
        'Nutrition Workshop: Meal Prep Basics',
        'Learn the fundamentals of meal preparation for fitness goals. Our nutritionist will guide you through planning, shopping, and preparing healthy meals for the week.',
        '2026-02-20 18:30:00',
        'Conference Room A',
        'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800',
        25,
        0,
        'published',
        NOW(),
        NOW()
    ),
    (
        gen_random_uuid(),
        'Weekend Warrior Challenge',
        'Test your limits in our monthly fitness challenge! Complete various workout stations and compete for prizes. All fitness levels welcome.',
        '2026-02-28 09:00:00',
        'Outdoor Training Area',
        'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800',
        50,
        0,
        'published',
        NOW(),
        NOW()
    );
    
    RAISE NOTICE '✅ Successfully added 3 courses and 3 events for February 2026!';
END $$;

-- Display the results
SELECT 'COURSES FOR FEBRUARY 2026:' as info;
SELECT 
    ct.title,
    ct.category,
    TO_CHAR(ci.start_time, 'YYYY-MM-DD') as date,
    TO_CHAR(ci.start_time, 'HH24:MI') as time,
    ct.capacity
FROM course_instances ci
JOIN course_templates ct ON ci.template_id = ct.id
WHERE ci.start_time >= '2026-02-01' AND ci.start_time < '2026-03-01'
ORDER BY ci.start_time;

SELECT '' as spacing;
SELECT 'EVENTS FOR FEBRUARY 2026:' as info;
SELECT 
    title,
    TO_CHAR(event_date, 'YYYY-MM-DD HH24:MI') as date_time,
    location,
    max_attendees
FROM events
WHERE event_date >= '2026-02-01' AND event_date < '2026-03-01'
ORDER BY event_date;
