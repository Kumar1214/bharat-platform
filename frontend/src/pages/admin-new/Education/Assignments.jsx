import React, { useState, useEffect } from 'react';
import { FiFileText, FiBook, FiUser, FiCheck, FiX, FiClock, FiEdit2, FiTrash2, FiSearch, FiFilter, FiPlus, FiEye, FiDownload } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Mock data for assignments
  const mockAssignments = [
    {
      id: 1,
      uuid: 'assign-001',
      courseId: 1,
      course: {
        id: 1,
        title: 'Introduction to Web Development',
        slug: 'intro-web-dev'
      },
      lessonId: 5,
      lesson: {
        id: 5,
        title: 'HTML Forms and Validation'
      },
      title: 'Create a Registration Form',
      description: 'Create a registration form with proper validation',
      instructions: 'Build a registration form with fields for name, email, password, and confirm password. Include client-side validation.',
      maxPoints: 100,
      dueDate: '2024-02-15T23:59:59Z',
      allowLateSubmission: true,
      lateSubmissionPenalty: 10,
      submissionType: 'file',
      maxFileSize: 10,
      allowedFileTypes: ['pdf', 'doc', 'docx', 'zip'],
      isActive: true,
      sortOrder: 1,
      submissions: 24,
      createdAt: '2024-01-10T09:00:00Z',
      updatedAt: '2024-01-10T09:00:00Z'
    },
    {
      id: 2,
      uuid: 'assign-002',
      courseId: 2,
      course: {
        id: 2,
        title: 'Advanced JavaScript Concepts',
        slug: 'advanced-js'
      },
      lessonId: 8,
      lesson: {
        id: 8,
        title: 'Error Handling'
      },
      title: 'Error Handling in Async Functions',
      description: 'Implement error handling for asynchronous operations',
      instructions: 'Write a JavaScript function that handles errors in async/await patterns and promises.',
      maxPoints: 85,
      dueDate: '2024-02-20T23:59:59Z',
      allowLateSubmission: false,
      lateSubmissionPenalty: 0,
      submissionType: 'text',
      maxFileSize: 0,
      allowedFileTypes: [],
      isActive: true,
      sortOrder: 2,
      submissions: 18,
      createdAt: '2024-01-15T11:00:00Z',
      updatedAt: '2024-01-15T11:00:00Z'
    },
    {
      id: 3,
      uuid: 'assign-003',
      courseId: 1,
      course: {
        id: 1,
        title: 'Introduction to Web Development',
        slug: 'intro-web-dev'
      },
      lessonId: 10,
      lesson: {
        id: 10,
        title: 'CSS Grid Layout'
      },
      title: 'Design a Responsive Portfolio',
      description: 'Create a responsive portfolio using CSS Grid',
      instructions: 'Design a portfolio page using CSS Grid layout. Include at least 3 sections.',
      maxPoints: 90,
      dueDate: '2024-02-25T23:59:59Z',
      allowLateSubmission: true,
      lateSubmissionPenalty: 5,
      submissionType: 'file',
      maxFileSize: 20,
      allowedFileTypes: ['zip', 'rar'],
      isActive: true,
      sortOrder: 3,
      submissions: 15,
      createdAt: '2024-01-20T14:00:00Z',
      updatedAt: '2024-01-20T14:00:00Z'
    },
    {
      id: 4,
      uuid: 'assign-004',
      courseId: 3,
      course: {
        id: 3,
        title: 'Python for Beginners',
        slug: 'python-beginners'
      },
      lessonId: 12,
      lesson: {
        id: 12,
        title: 'Object-Oriented Programming'
      },
      title: 'Create a Banking System',
      description: 'Implement a simple banking system using OOP concepts',
      instructions: 'Create classes for Account, Customer, and Transaction. Implement deposit, withdrawal, and transfer methods.',
      maxPoints: 100,
      dueDate: '2024-03-01T23:59:59Z',
      allowLateSubmission: false,
      lateSubmissionPenalty: 0,
      submissionType: 'file',
      maxFileSize: 15,
      allowedFileTypes: ['py', 'zip'],
      isActive: true,
      sortOrder: 4,
      submissions: 12,
      createdAt: '2024-01-25T16:00:00Z',
      updatedAt: '2024-01-25T16:00:00Z'
    },
    {
      id: 5,
      uuid: 'assign-005',
      courseId: 2,
      course: {
        id: 2,
        title: 'Advanced JavaScript Concepts',
        slug: 'advanced-js'
      },
      lessonId: 15,
      lesson: {
        id: 15,
        title: 'Testing and Debugging'
      },
      title: 'Unit Testing with Jest',
      description: 'Write unit tests for JavaScript functions',
      instructions: 'Create unit tests for the functions you implemented in previous assignments using Jest.',
      maxPoints: 75,
      dueDate: '2024-03-05T23:59:59Z',
      allowLateSubmission: true,
      lateSubmissionPenalty: 15,
      submissionType: 'file',
      maxFileSize: 10,
      allowedFileTypes: ['js', 'zip'],
      isActive: false,
      sortOrder: 5,
      submissions: 0,
      createdAt: '2024-01-30T10:00:00Z',
      updatedAt: '2024-01-30T10:00:00Z'
    }
  ];

  // Fetch assignments from API
  const fetchAssignments = async (page = 1, search = '', courseId = '') => {
    setLoading(true);
    try {
      const response = await api.get('/v1/lms/assignments', {
        params: {
          limit: itemsPerPage,
          page,
          search,
          courseId
        }
      });

      if (response.data && response.data.data) {
        setAssignments(response.data.data);
      } else {
        // Fallback to mock data if API returns empty
        setAssignments(mockAssignments);
      }
    } catch (error) {
      console.error('Error fetching assignments:', error);
      // Fallback to mock data on error
      setAssignments(mockAssignments);
      toast.error('Failed to load assignments, showing demo data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments(currentPage, searchTerm, selectedCourse);
  }, []);

  // Handle search and filter changes with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAssignments(1, searchTerm, selectedCourse);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, selectedCourse]);

  // Filter assignments based on search term and course (client-side for demo)
  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assignment.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assignment.course?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = selectedCourse ? assignment.course?.id?.toString() === selectedCourse : true;
    return matchesSearch && matchesCourse;
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredAssignments.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredAssignments.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    fetchAssignments(pageNumber, searchTerm, selectedCourse);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Assignments</h1>
          <p className="text-gray-600">Manage course assignments and submissions</p>
        </div>
        <Link
          to="/admin/education/assignments/create"
          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <FiPlus className="mr-2" />
          Add Assignment
        </Link>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search assignments..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1); // Reset to first page when searching
                }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
            <select
              value={selectedCourse}
              onChange={(e) => {
                setSelectedCourse(e.target.value);
                setCurrentPage(1); // Reset to first page when filtering
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Courses</option>
              <option value="1">Introduction to Web Development</option>
              <option value="2">Advanced JavaScript Concepts</option>
              <option value="3">Python for Beginners</option>
            </select>
          </div>

          <div className="flex items-end">
            <button className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center">
              <FiFilter className="mr-2" />
              More Filters
            </button>
          </div>
        </div>
      </div>

      {/* Assignments Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assignment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Points</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submissions</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentItems.map((assignment) => (
                <tr key={assignment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-lg flex items-center justify-center">
                        <FiFileText className="text-gray-500" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{assignment.title}</div>
                        <div className="text-sm text-gray-500">{assignment.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{assignment.course.title}</div>
                    <div className="text-sm text-gray-500">{assignment.lesson.title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(assignment.dueDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {assignment.maxPoints} pts
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {assignment.submissions} submitted
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${assignment.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                      }`}>
                      {assignment.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <Link to={`/admin/education/assignments/${assignment.id}/view`} className="text-indigo-600 hover:text-indigo-900">
                        <FiEye />
                      </Link>
                      <Link to={`/admin/education/assignments/${assignment.id}/edit`} className="text-green-600 hover:text-green-900">
                        <FiEdit2 />
                      </Link>
                      <button className="text-red-600 hover:text-red-900">
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-6 py-3 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{indexOfFirstItem + 1}</span> to{' '}
              <span className="font-medium">{Math.min(indexOfLastItem, filteredAssignments.length)}</span> of{' '}
              <span className="font-medium">{filteredAssignments.length}</span> results
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-1 rounded-md text-sm ${currentPage === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
              >
                Previous
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => handlePageChange(i + 1)}
                  className={`px-3 py-1 rounded-md text-sm ${currentPage === i + 1
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-3 py-1 rounded-md text-sm ${currentPage === totalPages
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Assignments;