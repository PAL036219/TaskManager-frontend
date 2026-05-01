import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Plus, Users, Trash2, Calendar, User, Flag, 
  MoreVertical, CheckCircle2, Circle, Clock, 
  AlertCircle, Loader2, X, Search, Filter
} from 'lucide-react';
import { fetchProjectById, addProjectMember } from '../store/projectSlice';
import { fetchTasks, createTask, updateTask, deleteTask } from '../store/taskSlice';
import { RootState, AppDispatch } from '../store';

const ProjectDetails = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { currentProject } = useSelector((state: RootState) => state.projects);
  const { tasks } = useSelector((state: RootState) => state.tasks);
  
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showTaskMenu, setShowTaskMenu] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newTask, setNewTask] = useState({ 
    title: '', 
    description: '', 
    priority: 'Medium', 
    dueDate: '',
    assigneeEmail: ''
  });
  const [newMember, setNewMember] = useState({ email: '', role: 'MEMBER' });

  const isAdmin = currentProject?.currentUserRole === 'ADMIN';

  useEffect(() => {
    if (id) {
      dispatch(fetchProjectById(id));
      dispatch(fetchTasks(id));
    }
  }, [id, dispatch]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (id) {
      const apiData = {
        title: newTask.title,
        description: newTask.description,
        priority: newTask.priority.toUpperCase(),
        dueDate: newTask.dueDate,
        status: 'TODO',
        assigneeEmail: newTask.assigneeEmail || undefined
      };
      await dispatch(createTask({ projectId: id, data: apiData }));
      setShowTaskModal(false);
      setNewTask({ title: '', description: '', priority: 'Medium', dueDate: '', assigneeEmail: '' });
      dispatch(fetchTasks(id));
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    if (id) {
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        await dispatch(updateTask({ 
          projectId: id, 
          taskId, 
          data: { ...task, status: newStatus } 
        }));
        dispatch(fetchTasks(id));
      }
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (id && window.confirm('Are you sure you want to delete this task?')) {
      await dispatch(deleteTask({ projectId: id, taskId }));
      dispatch(fetchTasks(id));
      setShowTaskMenu(null);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (id) {
      await dispatch(addProjectMember({ projectId: id, data: newMember }));
      setShowMemberModal(false);
      setNewMember({ email: '', role: 'MEMBER' });
      dispatch(fetchProjectById(id));
    }
  };

  const columns = [
    { name: 'Todo', status: 'TODO', icon: Circle, color: 'text-gray-400' },
    { name: 'In Progress', status: 'IN_PROGRESS', icon: Clock, color: 'text-blue-400' },
    { name: 'Review', status: 'REVIEW', icon: AlertCircle, color: 'text-yellow-400' },
    { name: 'Done', status: 'DONE', icon: CheckCircle2, color: 'text-green-400' }
  ];

  const getPriorityConfig = (priority: string) => {
    const priorities = {
      'URGENT': { label: 'Urgent', color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: AlertCircle },
      'HIGH': { label: 'High', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30', icon: Flag },
      'MEDIUM': { label: 'Medium', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: Flag },
      'LOW': { label: 'Low', color: 'bg-green-500/20 text-green-400 border-green-500/30', icon: Flag }
    };
    return priorities[priority?.toUpperCase() as keyof typeof priorities] || priorities['MEDIUM'];
  };

  const getStatusIcon = (status: string) => {
    const column = columns.find(c => c.status === status);
    return column?.icon || Circle;
  };

  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    task.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const memberCount = currentProject?.members?.length || 0;
  const completionRate = tasks.length > 0 
    ? Math.round((tasks.filter(t => t.status === 'DONE').length / tasks.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="p-6 md:p-8 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-white">
                    {currentProject?.name || 'Loading...'}
                  </h1>
                  <p className="text-slate-400 mt-1">
                    {currentProject?.description || 'No description available'}
                  </p>
                </div>
              </div>
              
              {/* Project Stats */}
              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-lg">
                  <Users className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-slate-300">{memberCount} members</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-slate-300">{completionRate}% complete</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-lg">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span className="text-sm text-slate-300">{tasks.length} total tasks</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              {isAdmin && (
                <button 
                  onClick={() => setShowMemberModal(true)} 
                  className="group px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-slate-200 transition-all duration-200 flex items-center gap-2"
                >
                  <Users className="w-4 h-4" />
                  <span>Invite</span>
                </button>
              )}
              <button 
                onClick={() => setShowTaskModal(true)} 
                className="group px-5 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl text-white font-semibold transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
              >
                <Plus className="w-4 h-4" />
                <span>New Task</span>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex justify-between text-sm text-slate-400 mb-2">
              <span>Project Progress</span>
              <span>{completionRate}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
                style={{ width: `${completionRate}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-80 pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Task Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {columns.map(column => {
            const columnTasks = filteredTasks.filter(t => t.status === column.status);
            const StatusIcon = column.icon;
            
            return (
              <div key={column.name} className="space-y-3">
                {/* Column Header */}
                <div className="flex items-center justify-between px-3 py-2">
                  <div className="flex items-center gap-2">
                    <StatusIcon className={`w-4 h-4 ${column.color}`} />
                    <h3 className="font-semibold text-slate-200">{column.name}</h3>
                    <span className="text-xs text-slate-500 bg-white/5 px-2 py-0.5 rounded-full">
                      {columnTasks.length}
                    </span>
                  </div>
                </div>

                {/* Tasks Container */}
                <div className="space-y-3 max-h-[calc(100vh-320px)] overflow-y-auto custom-scrollbar pr-1">
                  {columnTasks.map(task => {
                    const priorityConfig = getPriorityConfig(task.priority);
                    const PriorityIcon = priorityConfig.icon;
                    const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';
                    
                    return (
                      <div 
                        key={task.id} 
                        className="group relative bg-white/5 rounded-xl border border-white/10 hover:border-blue-500/50 transition-all duration-200 hover:transform hover:-translate-y-0.5"
                      >
                        <div className="p-4">
                          {/* Task Header */}
                          <div className="flex items-start justify-between mb-3">
                            <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium ${priorityConfig.color} border`}>
                              <PriorityIcon className="w-3 h-3" />
                              <span>{priorityConfig.label}</span>
                            </div>
                            
                            {isAdmin && (
                              <div className="relative">
                                <button
                                  onClick={() => setShowTaskMenu(showTaskMenu === task.id ? null : task.id)}
                                  className="p-1 rounded-lg hover:bg-white/10 transition-colors"
                                >
                                  <MoreVertical className="w-4 h-4 text-slate-500" />
                                </button>
                                
                                {showTaskMenu === task.id && (
                                  <>
                                    <div 
                                      className="fixed inset-0 z-10"
                                      onClick={() => setShowTaskMenu(null)}
                                    ></div>
                                    <div className="absolute right-0 mt-1 w-36 bg-slate-800 border border-white/10 rounded-lg shadow-xl z-20 overflow-hidden">
                                      <button
                                        onClick={() => handleDeleteTask(task.id)}
                                        className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-2"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                        Delete Task
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Task Title */}
                          <h4 className="font-medium text-white mb-2 line-clamp-2">
                            {task.title}
                          </h4>
                          
                          {/* Task Description */}
                          {task.description && (
                            <p className="text-xs text-slate-400 line-clamp-2 mb-3">
                              {task.description}
                            </p>
                          )}

                          {/* Task Footer */}
                          <div className="flex items-center justify-between text-xs pt-3 border-t border-white/10">
                            <div className="flex items-center gap-1.5 text-slate-500">
                              <User className="w-3 h-3" />
                              <span className="truncate max-w-[100px]">
                                {task.assigneeName || 'Unassigned'}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              {task.dueDate && (
                                <div className={`flex items-center gap-1 ${isOverdue ? 'text-red-400' : 'text-slate-500'}`}>
                                  <Calendar className="w-3 h-3" />
                                  <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                                </div>
                              )}
                              
                              {/* Status Selector */}
                              <select 
                                className="bg-white/5 text-xs text-slate-300 border border-white/10 rounded-lg px-2 py-1 outline-none cursor-pointer hover:bg-white/10 transition-colors"
                                value={task.status}
                                onChange={(e) => handleStatusChange(task.id, e.target.value)}
                              >
                                {columns.map(c => (
                                  <option key={c.status} value={c.status} className="bg-slate-800 text-slate-200">
                                    {c.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  
                  {columnTasks.length === 0 && (
                    <div className="text-center py-12 bg-white/5 rounded-xl border border-white/10 border-dashed">
                      <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-white/5 flex items-center justify-center">
                        <Circle className="w-6 h-6 text-slate-600" />
                      </div>
                      <p className="text-sm text-slate-500">No tasks</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Create Task Modal */}
        {showTaskModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-white/10 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>
              <div className="relative p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <Plus className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-xl font-bold text-white">Create New Task</h2>
                  </div>
                  <button 
                    onClick={() => setShowTaskModal(false)}
                    className="p-1 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <X className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
                
                <form onSubmit={handleCreateTask} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Task Title *</label>
                    <input 
                      required 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all" 
                      placeholder="Enter task title"
                      value={newTask.title} 
                      onChange={e => setNewTask({...newTask, title: e.target.value})} 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                    <textarea 
                      className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all min-h-[100px]" 
                      placeholder="Describe the task..."
                      value={newTask.description} 
                      onChange={e => setNewTask({...newTask, description: e.target.value})} 
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Priority</label>
                      <select 
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-all" 
                        value={newTask.priority} 
                        onChange={e => setNewTask({...newTask, priority: e.target.value})}
                      >
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                        <option>Urgent</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Due Date *</label>
                      <input 
                        type="date" 
                        required 
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-all" 
                        value={newTask.dueDate} 
                        onChange={e => setNewTask({...newTask, dueDate: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Assign to (Email)</label>
                    <input 
                      type="email" 
                      className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all" 
                      placeholder="user@example.com"
                      value={newTask.assigneeEmail} 
                      onChange={e => setNewTask({...newTask, assigneeEmail: e.target.value})} 
                    />
                  </div>
                  
                  <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-white/10">
                    <button 
                      type="button" 
                      onClick={() => setShowTaskModal(false)} 
                      className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl transition-all font-medium"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl transition-all font-medium shadow-lg"
                    >
                      Create Task
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Add Member Modal */}
        {showMemberModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-white/10 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300">
              <div className="relative p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl flex items-center justify-center">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-xl font-bold text-white">Invite Team Member</h2>
                  </div>
                  <button 
                    onClick={() => setShowMemberModal(false)}
                    className="p-1 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <X className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
                
                <form onSubmit={handleAddMember} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Email Address *</label>
                    <input 
                      required 
                      type="email" 
                      className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all" 
                      placeholder="colleague@company.com"
                      value={newMember.email} 
                      onChange={e => setNewMember({...newMember, email: e.target.value})} 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Role</label>
                    <select 
                      className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-all" 
                      value={newMember.role} 
                      onChange={e => setNewMember({...newMember, role: e.target.value})}
                    >
                      <option value="MEMBER">Member - Can view and create tasks</option>
                      <option value="ADMIN">Admin - Full project access</option>
                    </select>
                  </div>
                  
                  <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-white/10">
                    <button 
                      type="button" 
                      onClick={() => setShowMemberModal(false)} 
                      className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl transition-all font-medium"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white rounded-xl transition-all font-medium shadow-lg"
                    >
                      Send Invite
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 10px;
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes zoom-in-95 {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-in {
          animation-duration: 0.2s;
          animation-fill-mode: both;
        }
        .fade-in {
          animation-name: fade-in;
        }
        .zoom-in-95 {
          animation-name: zoom-in-95;
        }
      `}</style>
    </div>
  );
};

export default ProjectDetails;