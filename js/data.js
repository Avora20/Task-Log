// Supabase-backed data layer. UI fields are mapped to the existing database columns.
let data = { lists: [], tasks: [] };
let activeDataUserId = null;

function mapList(row) {
  return { id: row.id, userId: row.user_id, name: row.name, created: row.created_at };
}
function mapTask(row) {
  return { id: row.id, listId: row.list_id, userId: row.user_id, title: row.title,
    done: row.is_completed, priority: row.priority, due: row.due_date || '', created: row.created_at };
}

async function initializeData(userId) {
  activeDataUserId = userId;
  const [listsResult, tasksResult] = await Promise.all([
    supabaseClient.from('task_lists').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
    supabaseClient.from('tasks').select('*').eq('user_id', userId).order('created_at', { ascending: true })
  ]);
  if (listsResult.error) throw listsResult.error;
  if (tasksResult.error) throw tasksResult.error;
  data = { lists: (listsResult.data || []).map(mapList), tasks: (tasksResult.data || []).map(mapTask) };
}

function requireActiveUser() {
  if (!activeDataUserId || !currentUser || currentUser.id !== activeDataUserId) throw new Error('Your session has expired. Please sign in again.');
  return activeDataUserId;
}

async function createList(name) {
  const userId = requireActiveUser();
  const { data: row, error } = await supabaseClient.from('task_lists').insert({ user_id: userId, name }).select('*').single();
  if (error) throw error;
  data.lists.push(mapList(row));
}
async function updateList(id, name) {
  requireActiveUser();
  const { data: row, error } = await supabaseClient.from('task_lists').update({ name }).eq('id', id).select('*').single();
  if (error) throw error;
  const index = data.lists.findIndex(item => item.id === id);
  if (index !== -1) data.lists[index] = mapList(row);
}
async function deleteList(id) {
  requireActiveUser();
  const { error } = await supabaseClient.from('task_lists').delete().eq('id', id);
  if (error) throw error;
  data.lists = data.lists.filter(item => item.id !== id);
  data.tasks = data.tasks.filter(item => item.listId !== id);
}
async function createTask(values) {
  const userId = requireActiveUser();
  const { data: row, error } = await supabaseClient.from('tasks').insert({
    user_id: userId, list_id: values.listId, title: values.title,
    priority: values.priority, due_date: values.due || null, is_completed: false
  }).select('*').single();
  if (error) throw error;
  data.tasks.push(mapTask(row));
}
async function updateTask(id, values) {
  requireActiveUser();
  const { data: row, error } = await supabaseClient.from('tasks').update({
    list_id: values.listId, title: values.title, priority: values.priority,
    due_date: values.due || null
  }).eq('id', id).select('*').single();
  if (error) throw error;
  const index = data.tasks.findIndex(item => item.id === id);
  if (index !== -1) data.tasks[index] = mapTask(row);
}
async function setTaskCompleted(id, completed) {
  requireActiveUser();
  const { data: row, error } = await supabaseClient.from('tasks').update({ is_completed: completed }).eq('id', id).select('*').single();
  if (error) throw error;
  const index = data.tasks.findIndex(item => item.id === id);
  if (index !== -1) data.tasks[index] = mapTask(row);
}
async function deleteTaskRecord(id) {
  requireActiveUser();
  const { error } = await supabaseClient.from('tasks').delete().eq('id', id);
  if (error) throw error;
  data.tasks = data.tasks.filter(item => item.id !== id);
}
const save = () => {}; // Kept as a no-op for compatibility; all changes are persisted immediately.
const stats = () => ({
  lists: data.lists.length, tasks: data.tasks.length,
  done: data.tasks.filter(t => t.done).length,
  pending: data.tasks.filter(t => !t.done).length,
  overdue: data.tasks.filter(isOverdue).length
});
