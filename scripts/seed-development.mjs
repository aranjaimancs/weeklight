import { createClient } from "@supabase/supabase-js";

if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
  console.error("Development fixtures are disabled in production.");
  process.exit(1);
}

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running the development seed.");
  process.exit(1);
}

const client = createClient(url, key, { auth: { persistSession: false } });
const now = new Date();
const sunday = new Date(now);
sunday.setHours(12, 0, 0, 0);
sunday.setDate(now.getDate() - now.getDay());
const dateKey = (offset) => {
  const date = new Date(sunday);
  date.setDate(sunday.getDate() + offset);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
};

const courses = [
  { name: "ECON 410", color: "lavender" },
  { name: "COMP 210", color: "blue" },
  { name: "BUSI 102", color: "rose" },
  { name: "HNUR 305", color: "sage" },
];

const currentCourses = await client.from("courses").select("id, name");
if (currentCourses.error) throw currentCourses.error;
for (const course of courses) {
  const exists = currentCourses.data.some((item) => item.name.toLocaleLowerCase() === course.name.toLocaleLowerCase());
  if (!exists) {
    const insertedCourse = await client.from("courses").insert(course).select("id, name").single();
    if (insertedCourse.error) throw insertedCourse.error;
    currentCourses.data.push(insertedCourse.data);
  }
}
const courseId = Object.fromEntries(currentCourses.data.map((course) => [course.name, course.id]));

const tasks = [
  { title: "Problem Set 4", course_id: courseId["ECON 410"], due_date: dateKey(3), due_time: "23:59", assignment_url: "https://canvas.school.edu/assignments/problem-set-4" },
  { title: "Quiz Review", course_id: courseId["COMP 210"], due_date: dateKey(now.getDay() + 1) },
  { title: "Case Reading", course_id: courseId["BUSI 102"], due_date: dateKey(5) },
  { title: "Vocabulary Review", course_id: courseId["HNUR 305"], due_date: dateKey(10) },
];

const result = await client.from("tasks").insert(tasks);
if (result.error) throw result.error;
console.log("Added Weeklight development fixtures. Remove them from the planner when visual checks are complete.");
