import type { Course, CourseColor } from "@/lib/domain/types";
import { COURSE_COLORS } from "@/lib/domain/types";
import type { ValidCourseUpdate } from "@/lib/domain/validation";

export function CourseSettings({ courses, onUpdate }: { courses: Course[]; onUpdate: (id: string, input: ValidCourseUpdate) => void }) {
  return (
    <section className="settings-section" aria-labelledby="course-settings-title">
      <div className="settings-section-heading"><h3 id="course-settings-title">Courses</h3><p>Names and colors used on assignment cards.</p></div>
      {!courses.length ? <p className="settings-empty">Courses appear here as you add them to tasks.</p> : (
        <div className="course-settings-list">
          {courses.map((course) => (
            <div className="course-setting" key={course.id}>
              <span className="course-swatch" data-course-color={course.color} aria-hidden="true" />
              <input aria-label={`Course name for ${course.name}`} defaultValue={course.name} onBlur={(event) => {
                const name = event.currentTarget.value.trim();
                if (name && name !== course.name) onUpdate(course.id, { name });
              }} />
              <select aria-label={`Color for ${course.name}`} value={course.color} onChange={(event) => onUpdate(course.id, { color: event.target.value as CourseColor })}>
                {COURSE_COLORS.map((color) => <option value={color} key={color}>{color[0].toUpperCase() + color.slice(1)}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
