/* Banyan demo data — a made-up school. Every name and number here is fictional.
   Collaborators: change this file to try the design with different content. */
window.BANYAN_DATA = {
  school: 'Greenfield Public School',
  demoDay: 'Monday, 8 December, Period 3',

  people: {
    principal: { name: 'Mrs. Kavita Rao', short: 'KR', title: 'Principal' },
    teacher:   { name: 'Mr. Imran Sheikh', short: 'IS', title: 'Class teacher, 6B' },
    office:    { name: 'Mrs. Lakshmi Iyer', short: 'LI', title: 'Office & accounts' },
    parent:    { name: 'Mr. Rakesh Verma', short: 'RV', title: 'Parent' }
  },

  /* Class 6B — the teacher's class */
  students6B: [
    'Aarav Kapoor', 'Ananya Nair', 'Arjun Mehta', 'Avni Joshi', 'Diya Sharma', 'Farhan Qureshi',
    'Gauri Patil', 'Harsh Agarwal', 'Ishaan Jain', 'Jiya Bose', 'Kabir Malhotra', 'Kavya Reddy',
    'Krish Pandey', 'Meera Pillai', 'Mohammed Ali', 'Myra Kulkarni', 'Neel Desai', 'Navya Menon',
    'Om Chaturvedi', 'Pari Saxena', 'Pranav Iyer', 'Riya Verma', 'Rohan Das', 'Saanvi Gupta',
    'Sara Pinto', 'Shaurya Singh', 'Siya Banerjee', 'Tanvi Rao', 'Vihaan Chopra', 'Yash Thakur',
    'Zara Khan', 'Aditya Bhat'
  ],

  /* Whole-school attendance this morning, for the principal */
  classAttendance: [
    { cls: '1A', present: 38, total: 40, teacher: 'Ms. Fernandes' },
    { cls: '2A', present: 41, total: 42, teacher: 'Ms. Gill' },
    { cls: '3A', present: 36, total: 39, teacher: 'Mr. Pandit' },
    { cls: '4B', present: 40, total: 40, teacher: 'Ms. Ahuja' },
    { cls: '5A', present: 37, total: 41, teacher: 'Mr. Thomas' },
    { cls: '6B', present: 31, total: 32, teacher: 'Mr. Sheikh' },
    { cls: '7A', present: 39, total: 42, teacher: 'Ms. Kaur' },
    { cls: '8B', present: 35, total: 38, teacher: 'Mr. Dsouza' },
    { cls: '9C', present: null, total: 44, teacher: 'Ms. Batra' },
    { cls: '10A', present: 40, total: 43, teacher: 'Mr. Chawla' }
  ],

  fees: [
    { name: 'Riya Verma', cls: '6B', amount: 18500, status: 'due', date: '10 Dec' },
    { name: 'Kabir Malhotra', cls: '6B', amount: 18500, status: 'paid', date: '2 Dec' },
    { name: 'Sara Pinto', cls: '8B', amount: 21000, status: 'late', date: '30 Nov' },
    { name: 'Arjun Verma', cls: '3A', amount: 15500, status: 'due', date: '10 Dec' },
    { name: 'Meera Pillai', cls: '6B', amount: 18500, status: 'paid', date: '28 Nov' },
    { name: 'Farhan Qureshi', cls: '6B', amount: 18500, status: 'late', date: '30 Nov' },
    { name: 'Navya Menon', cls: '7A', amount: 19500, status: 'due', date: '10 Dec' },
    { name: 'Om Chaturvedi', cls: '10A', amount: 24000, status: 'paid', date: '1 Dec' },
    { name: 'Tanvi Rao', cls: '5A', amount: 17000, status: 'due', date: '10 Dec' },
    { name: 'Yash Thakur', cls: '9C', amount: 23000, status: 'late', date: '30 Nov' }
  ],

  homework: [
    { cls: '6B', subject: 'Maths', task: 'Page 42, questions 1 to 8 (fractions).', due: 'Tomorrow', by: 'Mr. Sheikh' },
    { cls: '6B', subject: 'English', task: 'Write 10 lines about your favourite festival.', due: 'Monday', by: 'Ms. Kaur' },
    { cls: '6B', subject: 'Science', task: 'Draw and label the parts of a flower.', due: 'Wednesday', by: 'Mr. Sheikh' }
  ],

  /* Teacher's timetable for today. Periods with "now" are highlighted. */
  timetable: [
    { time: '7:50', label: 'Assembly', room: 'Courtyard' },
    { time: '8:05', label: 'Maths, 6B', room: 'Room 12' },
    { time: '8:50', label: 'Maths, 6A', room: 'Room 11' },
    { time: '9:35', label: 'Science, 6B', room: 'Science lab', now: true },
    { time: '10:20', label: 'Free period', room: 'Staff room', free: true },
    { time: '11:00', label: 'Lunch', room: '', free: true },
    { time: '11:30', label: 'Maths, 7A', room: 'Room 15' },
    { time: '12:15', label: 'Maths, 8B', room: 'Room 18' },
    { time: '1:00', label: 'Science, 6A', room: 'Science lab' }
  ],

  messageTemplates: [
    { label: 'School closed', text: 'Dear parents, school will be closed on Monday, 15 December, for the local election. Classes resume on Tuesday.' },
    { label: 'PTM reminder', text: 'Dear parents, the Parent–Teacher Meeting for Term 2 is on Saturday, 13 December, from 9:00 to 12:00. Please come with your child’s diary.' },
    { label: 'Sports day', text: 'Dear parents, Sports Day is on Friday, 19 December. Children should come in their house T-shirt and white shoes.' }
  ],

  /* The parent's children */
  children: [
    { name: 'Riya Verma', cls: '6B', short: 'RV', present: true, inAt: '7:52', homework: 'Maths: page 42, Q 1–8', fee: { amount: 18500, due: '10 Dec' } },
    { name: 'Arjun Verma', cls: '3A', short: 'AV', present: true, inAt: '7:49', homework: 'Hindi: learn the poem on page 18', fee: { amount: 15500, due: '10 Dec' } }
  ]
};
