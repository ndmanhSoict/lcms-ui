import type {
  ParentAssignmentItem,
  ParentChildClassItem,
  ParentChildItem,
  ParentGradeItem,
  ParentOverviewData,
  ParentSessionItem,
} from '@/features/parent-dashboard/types'

export interface ParentClassView extends ParentChildClassItem {
  children: ParentChildItem[]
}

export function getParentClasses(children: ParentChildItem[]) {
  const classMap = new Map<string, ParentClassView>()

  children.forEach((child) => {
    child.activeClasses.forEach((classItem) => {
      const id = classItem.id || `${classItem.name}-${classItem.code}`
      const current = classMap.get(id)

      if (current) {
        current.children.push(child)
        return
      }

      classMap.set(id, {
        ...classItem,
        id,
        children: [child],
      })
    })
  })

  return [...classMap.values()]
}

export function getClassChildren(classItem: ParentClassView) {
  return classItem.children
}

export function getClassSessions(
  overview: ParentOverviewData | undefined,
  classId: string,
): ParentSessionItem[] {
  return [
    ...(overview?.schedule.todaySessions ?? []),
    ...(overview?.schedule.upcomingSessions ?? []),
  ].filter((session) => session.classId === classId)
}

export function getClassAssignments(
  overview: ParentOverviewData | undefined,
  classId: string,
): ParentAssignmentItem[] {
  return (overview?.assignments.activeVisible ?? []).filter((assignment) => assignment.classId === classId)
}

export function getClassGrades(
  overview: ParentOverviewData | undefined,
  classItem: ParentClassView,
): ParentGradeItem[] {
  const childIds = new Set(classItem.children.map((child) => child.id))
  return (overview?.grades.latestPublished ?? []).filter(
    (grade) => childIds.has(grade.studentId) && grade.classId === classItem.id,
  )
}
