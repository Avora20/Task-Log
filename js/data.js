// Stage 2: task data remains local for now, but is namespaced per authenticated user.
// Stage 4 will replace this temporary adapter with Supabase database queries.
let data = { lists: [], tasks: [] };
let dataStorageKey = null;

function initializeData(userId) {
  dataStorageKey = `tasklog-data:${userId}`;
  try {
    data = JSON.parse(localStorage.getItem(dataStorageKey) || 'null') || { lists: [], tasks: [] };
  } catch {
    data = { lists: [], tasks: [] };
  }
}

const save = () => {
  if (dataStorageKey) localStorage.setItem(dataStorageKey, JSON.stringify(data));
};
const stats = () => ({
  lists: data.lists.length,
  tasks: data.tasks.length,
  done: data.tasks.filter(t => t.done).length,
  pending: data.tasks.filter(t => !t.done).length,
  overdue: data.tasks.filter(isOverdue).length
});
