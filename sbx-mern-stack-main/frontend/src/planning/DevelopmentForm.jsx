import React, { useState } from 'react';
import {
  CustomInput,
  CustomDatePicker,
  CustomSelect,
  CustomTable,
  FormSection,
} from '../components';

const DevelopmentForm = () => {
  const [formData, setFormData] = useState({
    milestones: [
      { sNo: 1, milestoneName: '', startDate: '', eta: '', objective: '', criteria: '', listTask: '' },
    ],
    tasks: [
      { taskId: '', name: '', description: '', engineer: '', startDate: '', endDate: '', status: '' },
    ],
  });

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleMilestoneChange = (index, field, value) => {
    const updatedMilestones = [...formData.milestones];
    updatedMilestones[index] = { ...updatedMilestones[index], [field]: value };
    setFormData({ ...formData, milestones: updatedMilestones });
  };

  const handleTaskChange = (index, field, value) => {
    const updatedTasks = [...formData.tasks];
    updatedTasks[index] = { ...updatedTasks[index], [field]: value };
    setFormData({ ...formData, tasks: updatedTasks });
  };

  const handleAddMilestone = () => {
    setFormData({
      ...formData,
      milestones: [
        ...formData.milestones,
        { sNo: formData.milestones.length + 1, milestoneName: '', startDate: '', eta: '', objective: '', criteria: '', listTask: '' },
      ],
    });
  };

  const handleDeleteMilestone = (index) => {
    setFormData({
      ...formData,
      milestones: formData.milestones.filter((_, i) => i !== index),
    });
  };

  const handleAddTask = () => {
    setFormData({
      ...formData,
      tasks: [
        ...formData.tasks,
        { taskId: '', name: '', description: '', engineer: '', startDate: '', endDate: '', status: '' },
      ],
    });
  };

  const handleDeleteTask = (index) => {
    setFormData({
      ...formData,
      tasks: formData.tasks.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Development Form Data:', formData);
    alert('Development form submitted! Check console for details.');
  };

  const milestoneColumns = [
    { key: 'sNo', label: 'S.No' },
    { key: 'milestoneName', label: 'Milestone Name' },
    { key: 'startDate', label: 'Start Date' },
    { key: 'eta', label: 'ETA' },
    { key: 'objective', label: 'Objective' },
  ];

  const taskColumns = [
    { key: 'taskId', label: 'Task ID' },
    { key: 'name', label: 'Name' },
    { key: 'engineer', label: 'Engineer' },
    { key: 'startDate', label: 'Start Date' },
    { key: 'endDate', label: 'End Date' },
    { key: 'status', label: 'Status' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-8" style={{ fontSize: '1.5rem' }}>Development Form</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
          {/* Milestones Section */}
          <FormSection title="Milestones" className="md:col-span-2 lg:col-span-3">
            <div className="md:col-span-2 lg:col-span-3">
              <div className="space-y-4">
                {formData.milestones.map((milestone, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <CustomInput
                        label="Milestone Name"
                        placeholder="Enter milestone name"
                        value={milestone.milestoneName}
                        onChange={(e) =>
                          handleMilestoneChange(index, 'milestoneName', e.target.value)
                        }
                      />
                      <CustomDatePicker
                        label="Start Date"
                        value={milestone.startDate}
                        onChange={(e) =>
                          handleMilestoneChange(index, 'startDate', e.target.value)
                        }
                      />
                      <CustomDatePicker
                        label="ETA"
                        value={milestone.eta}
                        onChange={(e) =>
                          handleMilestoneChange(index, 'eta', e.target.value)
                        }
                      />
                      <CustomInput
                        label="Objective"
                        placeholder="Enter objective"
                        value={milestone.objective}
                        onChange={(e) =>
                          handleMilestoneChange(index, 'objective', e.target.value)
                        }
                      />
                      <CustomInput
                        label="Criteria"
                        placeholder="Enter criteria"
                        value={milestone.criteria}
                        onChange={(e) =>
                          handleMilestoneChange(index, 'criteria', e.target.value)
                        }
                      />
                    </div>
                    {/* <button
                      type="button"
                      onClick={() => handleDeleteMilestone(index)}
                      className="text-red-500 hover:text-red-700 font-medium"
                    >
                      Delete Milestone
                    </button> */}
                  </div>
                ))}
              </div>
              {/* <button
                type="button"
                onClick={handleAddMilestone}
                className="mt-4 px-4 py-2 text-white rounded-lg hover:opacity-90 font-medium"
                style={{ backgroundColor: '#4a42d6' }}
              >
                + Add Milestone
              </button> */}
            </div>
          </FormSection>

          {/* Tasks Section */}
          <FormSection title="Tasks (MS1)" className="md:col-span-2 lg:col-span-3">
            <div className="md:col-span-2 lg:col-span-3">
              <div className="space-y-4">
                {formData.tasks.map((task, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <CustomInput
                        label="Task ID"
                        placeholder="Enter task ID"
                        value={task.taskId}
                        onChange={(e) =>
                          handleTaskChange(index, 'taskId', e.target.value)
                        }
                      />
                      <CustomInput
                        label="Name"
                        placeholder="Enter task name"
                        value={task.name}
                        onChange={(e) =>
                          handleTaskChange(index, 'name', e.target.value)
                        }
                      />
                      <CustomInput
                        label="Engineer"
                        placeholder="Enter engineer name"
                        value={task.engineer}
                        onChange={(e) =>
                          handleTaskChange(index, 'engineer', e.target.value)
                        }
                      />
                      <CustomDatePicker
                        label="Start Date"
                        value={task.startDate}
                        onChange={(e) =>
                          handleTaskChange(index, 'startDate', e.target.value)
                        }
                      />
                      <CustomDatePicker
                        label="End Date"
                        value={task.endDate}
                        onChange={(e) =>
                          handleTaskChange(index, 'endDate', e.target.value)
                        }
                      />
                      <CustomSelect
                        label="Status"
                        options={[
                          { value: 'pending', label: 'Pending' },
                          { value: 'inprogress', label: 'In Progress' },
                          { value: 'completed', label: 'Completed' },
                        ]}
                        value={task.status}
                        onChange={(e) =>
                          handleTaskChange(index, 'status', e.target.value)
                        }
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteTask(index)}
                      className="text-red-500 hover:text-red-700 font-medium"
                    >
                      Delete Task
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleAddTask}
                className="mt-4 px-4 py-2 text-white rounded-lg hover:opacity-90 font-medium"
                style={{ backgroundColor: '#4a42d6' }}
              >
                + Add Task
              </button>
            </div>
          </FormSection>

          {/* Submit Button */}
          <div className="flex gap-4 mt-8">
            <button
              type="submit"
              className="px-6 py-3 text-white rounded-lg hover:opacity-90 font-semibold transition-colors"
              style={{ backgroundColor: '#4a42d6' }}
            >
              Submit
            </button>
            <button
              type="reset"
              className="px-6 py-3 rounded-lg hover:opacity-90 font-semibold transition-colors"
              style={{ backgroundColor: '#f2f3f5', color: '#4a42d6' }}
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DevelopmentForm;
