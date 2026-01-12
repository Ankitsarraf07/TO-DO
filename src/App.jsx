import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
    const [tasks, setTasks] = useState([]);
    const [inputText, setInputText] = useState('');
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        const savedTasks = localStorage.getItem('todoTasks');
        if (savedTasks) {
            setTasks(JSON.parse(savedTasks));
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('todoTasks', JSON.stringify(tasks));
    }, [tasks]);

    useEffect(() => {
        const interval = setInterval(() => {
            setTasks(prevTasks =>
                prevTasks.map(task => {
                    if (task.timerRunning && task.timeRemaining > 0) {
                        return { ...task, timeRemaining: task.timeRemaining - 1 };
                    } else if (task.timerRunning && task.timeRemaining === 0) {
                        return { ...task, timerRunning: false };
                    }
                    return task;
                })
            );
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const parseDuration = (text) => {
        const durationRegex = /(\d+)\s*(h|m)/gi;
        let totalMinutes = 0;
        let match;

        while ((match = durationRegex.exec(text)) !== null) {
            const value = parseInt(match[1]);
            const unit = match[2].toLowerCase();
            totalMinutes += unit === 'h' ? value * 60 : value;
        }

        return totalMinutes;
    };

    const handleAddChecklist = () => {
        if (!inputText.trim()) return;

        const lines = inputText.split('\n').filter(line => line.trim());
        const newTasks = lines.map(line => {
            const duration = parseDuration(line);
            const taskText = line.replace(/\d+\s*(h|m)/gi, '').trim();

            return {
                id: Date.now() + Math.random(),
                text: taskText,
                completed: false,
                duration: duration || null,
                timeRemaining: duration ? duration * 60 : 0,
                timerRunning: false
            };
        });

        setTasks([...tasks, ...newTasks]);
        setInputText('');
    };

    const toggleTask = (id) => {
        setTasks(tasks.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        ));
    };

    const deleteTask = (id) => {
        setTasks(tasks.filter(task => task.id !== id));
    };

    const updateDuration = (id, minutes) => {
        setTasks(tasks.map(task =>
            task.id === id ? {
                ...task,
                duration: minutes,
                timeRemaining: minutes * 60,
                timerRunning: false
            } : task
        ));
    };

    const startTimer = (id) => {
        setTasks(tasks.map(task =>
            task.id === id && task.timeRemaining > 0
                ? { ...task, timerRunning: true }
                : task
        ));
    };

    const pauseTimer = (id) => {
        setTasks(tasks.map(task =>
            task.id === id ? { ...task, timerRunning: false } : task
        ));
    };

    const resetTimer = (id) => {
        setTasks(tasks.map(task =>
            task.id === id ? {
                ...task,
                timeRemaining: task.duration * 60,
                timerRunning: false
            } : task
        ));
    };

    const formatTime = (seconds) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    const getProgress = (task) => {
        if (!task.duration) return 0;
        const totalSeconds = task.duration * 60;
        return ((totalSeconds - task.timeRemaining) / totalSeconds) * 100;
    };

    const filteredTasks = tasks.filter(task => {
        if (filter === 'completed') return task.completed;
        if (filter === 'pending') return !task.completed;
        return true;
    });

    const stats = {
        total: tasks.length,
        completed: tasks.filter(t => t.completed).length,
        pending: tasks.filter(t => !t.completed).length
    };

    return (
        <div className="app">
            <div className="container">
                <header>
                    <h1>✨ To-Do List</h1>
                    <p className="subtitle">Paste multiple tasks and manage your time efficiently</p>
                </header>

                <div className="input-section">
                    <textarea
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Paste your tasks here...&#10;Example:&#10;Learn React 30m&#10;Gym 1h&#10;Study Flutter 2h"
                        rows="5"
                    />
                    <button className="add-btn" onClick={handleAddChecklist}>
                        ➕ Add Checklist
                    </button>
                </div>

                <div className="stats">
                    <div className="stat-card">
                        <span className="stat-number">{stats.total}</span>
                        <span className="stat-label">Total</span>
                    </div>
                    <div className="stat-card completed">
                        <span className="stat-number">{stats.completed}</span>
                        <span className="stat-label">Completed</span>
                    </div>
                    <div className="stat-card pending">
                        <span className="stat-number">{stats.pending}</span>
                        <span className="stat-label">Pending</span>
                    </div>
                </div>

                <div className="filters">
                    <button
                        className={filter === 'all' ? 'active' : ''}
                        onClick={() => setFilter('all')}
                    >
                        All
                    </button>
                    <button
                        className={filter === 'completed' ? 'active' : ''}
                        onClick={() => setFilter('completed')}
                    >
                        Completed
                    </button>
                    <button
                        className={filter === 'pending' ? 'active' : ''}
                        onClick={() => setFilter('pending')}
                    >
                        Pending
                    </button>
                </div>

                <div className="tasks-list">
                    {filteredTasks.length === 0 ? (
                        <div className="empty-state">
                            <p>📋 No tasks yet. Add some tasks to get started!</p>
                        </div>
                    ) : (
                        filteredTasks.map(task => (
                            <div key={task.id} className={`task-card ${task.completed ? 'completed' : ''}`}>
                                <div className="task-header">
                                    <input
                                        type="checkbox"
                                        checked={task.completed}
                                        onChange={() => toggleTask(task.id)}
                                        className="checkbox"
                                    />
                                    <span className="task-text">{task.text}</span>
                                    <button className="delete-btn" onClick={() => deleteTask(task.id)}>
                                        🗑️
                                    </button>
                                </div>

                                <div className="task-controls">
                                    <div className="duration-input">
                                        <label>⏱️ Duration:</label>
                                        <input
                                            type="number"
                                            value={task.duration || ''}
                                            onChange={(e) => updateDuration(task.id, parseInt(e.target.value) || 0)}
                                            placeholder="Min"
                                            min="0"
                                        />
                                        <span>min</span>
                                    </div>

                                    {task.duration > 0 && (
                                        <div className="timer-section">
                                            <div className="timer-display">
                                                <span className="time">{formatTime(task.timeRemaining)}</span>
                                                <div className="progress-bar">
                                                    <div
                                                        className="progress-fill"
                                                        style={{ width: `${getProgress(task)}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                            <div className="timer-buttons">
                                                {!task.timerRunning ? (
                                                    <button
                                                        className="timer-btn start"
                                                        onClick={() => startTimer(task.id)}
                                                        disabled={task.timeRemaining === 0}
                                                    >
                                                        ▶️ Start
                                                    </button>
                                                ) : (
                                                    <button
                                                        className="timer-btn pause"
                                                        onClick={() => pauseTimer(task.id)}
                                                    >
                                                        ⏸️ Pause
                                                    </button>
                                                )}
                                                <button
                                                    className="timer-btn reset"
                                                    onClick={() => resetTimer(task.id)}
                                                >
                                                    🔄 Reset
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <footer className="copyright">
                    <p>© @ankitsarraf</p>
                </footer>
            </div>
        </div>
    );
}

export default App;