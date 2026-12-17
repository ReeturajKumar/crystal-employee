import "server-only";

export type Role = "manager" | "employee";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

// Prototype only: the brief allows hardcoded users, so each role shares one demo password.
const DEMO_PASSWORDS: Record<Role, string> = {
  manager: "manager123",
  employee: "employee123",
};

const EMPLOYEE_NAMES = [
  "Aarav Sharma",
  "Aditi Rao",
  "Arjun Mehta",
  "Diya Nair",
  "Farhan Ali",
  "Ishaan Gupta",
  "Kavya Iyer",
  "Kabir Singh",
  "Meera Joshi",
  "Mohit Verma",
  "Neha Kapoor",
  "Nikhil Das",
  "Pooja Reddy",
  "Rahul Bose",
  "Riya Sen",
  "Rohan Patel",
  "Sana Khan",
  "Tanvi Kulkarni",
  "Vikram Chauhan",
  "Zoya Fernandes",
];

function createUser(id: string, name: string, role: Role): User {
  const email = `${name.toLowerCase().replace(" ", ".")}@crystal.example`;
  return { id, name, email, role };
}

export const USERS: User[] = [
  createUser("mgr-01", "Priya Menon", "manager"),
  ...EMPLOYEE_NAMES.map((name, index) =>
    createUser(`emp-${String(index + 1).padStart(2, "0")}`, name, "employee"),
  ),
];

export const EMPLOYEES = USERS.filter((user) => user.role === "employee");

export function findUserById(id: string) {
  return USERS.find((user) => user.id === id);
}

export function findUserByCredentials(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  return USERS.find(
    (user) =>
      user.email === normalizedEmail && DEMO_PASSWORDS[user.role] === password,
  );
}

/** One ready-to-use account per role, shown on the login page for reviewers. */
export const DEMO_ACCOUNTS = (["manager", "employee"] as const).map((role) => {
  const user = USERS.find((candidate) => candidate.role === role)!;
  return { role, email: user.email, password: DEMO_PASSWORDS[role] };
});

export type DemoAccount = (typeof DEMO_ACCOUNTS)[number];
