const { Task } = require('../models');

const getAllTasks = async () => {
    return await Task.findAll();
};

const getTaskById = async (id) => {
    const task = await Task.findByPk(id);
    if (!task) {
        throw new Error(`Task with id ${id} not found`);
    }
    return task;
};

const createTask = async (taskData) => {
    return await Task.create(taskData);
};

const updateTask = async (id, updateData) => {
    const task = await getTaskById(id);
    return await task.update(updateData);
};

const deleteTask = async (id) => {
    const task = await getTaskById(id);
    await task.destroy();
    return { message: 'Task deleted successfully ✅' };
};

module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};
