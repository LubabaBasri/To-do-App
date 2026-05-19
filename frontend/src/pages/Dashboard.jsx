import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Plus, Trash2, CheckCircle, Circle, ClipboardList, Loader2 } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [newTask, setNewTask] = useState({ taskTitle: '', description: '' });
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const user = JSON.parse(localStorage.getItem('user'));
    const navigate = useNavigate();

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await api.get('/tasks');
            setTasks(res.data);
        } catch (err) {
            console.error(err);
            if (err.response?.status === 401) handleLogout();
        } finally {
            setLoading(false);
        }
    };

    const handleAddTask = async (e) => {
        e.preventDefault();
        if (!newTask.taskTitle.trim()) return;
        setAdding(true);
        try {
            const res = await api.post('/tasks', newTask);
            setTasks([res.data, ...tasks]);
            setNewTask({ taskTitle: '', description: '' });
        } catch (err) {
            console.error(err);
        } finally {
            setAdding(false);
        }
    };

    const toggleTask = async (id, status) => {
        const newStatus = status === 'completed' ? 'pending' : 'completed';
        try {
            const res = await api.put(`/tasks/${id}`, { status: newStatus });
            setTasks(tasks.map(t => t.id === id ? res.data : t));
        } catch (err) {
            console.error(err);
        }
    };

    const deleteTask = async (id) => {
        try {
            await api.delete(`/tasks/${id}`);
            setTasks(tasks.filter(t => t.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
            {/* Header */}
            <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                marginBottom: '3rem',
                animation: 'fadeIn 0.6s ease-out'
            }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '700' }}>Hello, {user?.username || 'User'}!</h1>
                    <p style={{ color: 'var(--text-muted)' }}>You have {tasks.filter(t => t.status !== 'completed').length} pending tasks</p>
                </div>
                <button onClick={handleLogout} className="glass-card" style={{ 
                    padding: '0.75rem 1rem', 
                    border: '1px solid var(--border)',
                    color: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    borderRadius: '12px',
                    fontSize: '0.875rem',
                    fontWeight: '600'
                }}>
                    <LogOut size={18} /> Logout
                </button>
            </div>

            {/* Add Task Form */}
            <motion.form 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleAddTask}
                className="glass-card"
                style={{ padding: '1.5rem', marginBottom: '2.5rem' }}
            >
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <input 
                        type="text" 
                        className="input-field" 
                        placeholder="Task Title..." 
                        style={{ flex: 1 }}
                        value={newTask.taskTitle}
                        onChange={(e) => setNewTask({ ...newTask, taskTitle: e.target.value })}
                        required
                    />
                    <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '0 1.5rem' }} disabled={adding}>
                        {adding ? <Loader2 className="animate-spin" /> : <Plus />} Add Task
                    </button>
                </div>
                <input 
                    type="text" 
                    className="input-field" 
                    placeholder="Description (optional)..." 
                    style={{ marginTop: '1rem', fontSize: '0.875rem' }}
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                />
            </motion.form>

            {/* Task List */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                    <Loader2 size={48} className="animate-spin" style={{ color: 'var(--primary)', opacity: 0.5 }} />
                </div>
            ) : tasks.length === 0 ? (
                <div className="glass-card" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                    <ClipboardList size={64} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                    <p>No tasks yet. Add one above to get started!</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <AnimatePresence>
                        {tasks.map((task) => (
                            <motion.div 
                                key={task.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                layout
                                className="glass-card"
                                style={{ 
                                    padding: '1.25rem', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '1.25rem',
                                    borderLeft: `4px solid ${task.status === 'completed' ? 'var(--success)' : 'var(--primary)'}`
                                }}
                            >
                                <button 
                                    onClick={() => toggleTask(task.id, task.status)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                                >
                                    {task.status === 'completed' ? 
                                        <CheckCircle size={24} color="var(--success)" /> : 
                                        <Circle size={24} color="var(--border)" />
                                    }
                                </button>
                                
                                <div style={{ flex: 1 }}>
                                    <h3 style={{ 
                                        fontSize: '1.125rem', 
                                        fontWeight: '600',
                                        textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                                        color: task.status === 'completed' ? 'var(--text-muted)' : 'var(--text-main)',
                                        marginBottom: '0.25rem'
                                    }}>
                                        {task.taskTitle}
                                    </h3>
                                    {task.description && (
                                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{task.description}</p>
                                    )}
                                </div>

                                <button 
                                    onClick={() => deleteTask(task.id)}
                                    style={{ 
                                        background: 'rgba(244, 63, 94, 0.1)', 
                                        border: 'none', 
                                        padding: '0.5rem', 
                                        borderRadius: '8px', 
                                        color: 'var(--accent)',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
