// Seed data used the first time the app runs (or after "Reset demo data").
// Due dates are relative to "now" so the demo always has upcoming and overdue work.

export const SEED_USERS = [
  { id: 'a1', name: 'Dr. Ananya Sen', email: 'ananya.sen@uni.edu', role: 'admin', dept: 'Computer Science' },
  { id: 'a2', name: 'Prof. Rahul Mehta', email: 'rahul.mehta@uni.edu', role: 'admin', dept: 'Mathematics' },
  { id: 's1', name: 'Aarav Sharma', email: 'aarav@student.uni.edu', role: 'student' },
  { id: 's2', name: 'Diya Patel', email: 'diya@student.uni.edu', role: 'student' },
  { id: 's3', name: 'Kabir Singh', email: 'kabir@student.uni.edu', role: 'student' },
  { id: 's4', name: 'Meera Iyer', email: 'meera@student.uni.edu', role: 'student' },
  { id: 's5', name: 'Rohan Das', email: 'rohan@student.uni.edu', role: 'student' },
];

const DAY = 24 * 60 * 60 * 1000;

function daysFromNow(days) {
  const d = new Date(Date.now() + days * DAY);
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

function stamp(daysAgo) {
  return new Date(Date.now() - daysAgo * DAY).toISOString();
}

export function createSeedData() {
  const allStudents = SEED_USERS.filter((u) => u.role === 'student').map((u) => u.id);

  const assignments = [
    {
      id: 'as1',
      title: 'React Fundamentals Lab',
      description:
        'Build a small to-do app using functional components, useState and useEffect. Upload your project folder to the Drive link.',
      dueDate: daysFromNow(5),
      driveLink: 'https://drive.google.com/drive/folders/react-fundamentals-lab',
      createdBy: 'a1',
      assignedTo: allStudents,
      createdAt: stamp(6),
    },
    {
      id: 'as2',
      title: 'Data Structures: Linked Lists',
      description:
        'Implement a singly and doubly linked list with insert, delete and reverse operations. Include time-complexity notes.',
      dueDate: daysFromNow(-2),
      driveLink: 'https://drive.google.com/drive/folders/linked-lists',
      createdBy: 'a1',
      assignedTo: allStudents,
      createdAt: stamp(10),
    },
    {
      id: 'as3',
      title: 'Database Design Mini-Project',
      description:
        'Design an ER diagram and normalized schema (3NF) for a library management system. Submit a PDF report.',
      dueDate: daysFromNow(12),
      driveLink: 'https://drive.google.com/drive/folders/db-design',
      createdBy: 'a1',
      assignedTo: ['s1', 's2', 's3'],
      createdAt: stamp(2),
    },
    {
      id: 'as4',
      title: 'Linear Algebra Problem Set 3',
      description: 'Solve problems 1–15 on eigenvalues and eigenvectors. Scan handwritten work into a single PDF.',
      dueDate: daysFromNow(3),
      driveLink: 'https://drive.google.com/drive/folders/linear-algebra-ps3',
      createdBy: 'a2',
      assignedTo: allStudents,
      createdAt: stamp(4),
    },
    {
      id: 'as5',
      title: 'Probability Case Study',
      description: 'Analyse the provided dataset and estimate the probability distributions asked in the brief.',
      dueDate: daysFromNow(8),
      driveLink: 'https://drive.google.com/drive/folders/probability-case-study',
      createdBy: 'a2',
      assignedTo: ['s3', 's4', 's5'],
      createdAt: stamp(1),
    },
  ];

  // submissions[assignmentId][studentId] = ISO timestamp of submission
  const submissions = {
    as1: { s1: stamp(1), s3: stamp(0.5) },
    as2: { s1: stamp(3), s2: stamp(3), s4: stamp(2.5), s5: stamp(2) },
    as3: {},
    as4: { s2: stamp(1) },
    as5: { s4: stamp(0.2) },
  };

  return { users: SEED_USERS, assignments, submissions };
}
