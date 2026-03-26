import React, { useState, useEffect } from 'react';
import { FiBook, FiUser, FiBarChart2, FiCheck, FiX, FiClock, FiPlay, FiEye, FiEdit2, FiTrash2, FiSearch, FiFilter, FiPlus } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const CourseProgress = () => {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Mock data for course progress
  const mockProgress = [
    {
      id: 1,
      userId: 1,
      user: {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        avatar: null
      },
      courseId: 1,
      course: {
        id: 1,
        title: 'Introduction to Web Development',
        slug: 'intro-web-dev',
        thumbnail: null
      },
      lessonId: 3,
      lesson: {
        id: 3,
        title: 'HTML Basics',
        type: 'video'
      },
      progress: 75,
      completed: false,
      completedAt: null,
      lastAccessedAt: '2024-01-15T10:30:00Z',
      timeSpent: 1800, // in seconds
      totalLessonsCompleted: 6,
      totalLessons: 12,
      quizScores: [
        { quizId: 1, score: 85, maxScore: 100 },
        { quizId: 2, score: 92, maxScore: 100 }
      ],
      assignmentSubmissions: [
        { assignmentId: 1, submitted: true, grade: 88 }
      ],
      certificateIssued: false,
      certificateIssuedAt: null,
      certificateSerial: null,
      createdAt: '2024-01-10T09:00:00Z',
      updatedAt: '2024-01-15T10:30:00Z'
    },
    {
      id: 2,
      userId: 2,
      user: {
        id: 2,
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        avatar: null
      },
      courseId: 2,
      course: {
        id: 2,
        title: 'Advanced JavaScript Concepts',
        slug: 'advanced-js',
        thumbnail: null
      },
      lessonId: 5,
      lesson: {
        id: 5,
        title: 'Asynchronous Programming',
        type: 'video'
      },
      progress: 100,
      completed: true,
      completedAt: '2024-01-14T15:45:00Z',
      lastAccessedAt: '2024-01-14T15:45:00Z',
      timeSpent: 3600, // in seconds
      totalLessonsCompleted: 10,
      totalLessons: 10,
      quizScores: [
        { quizId: 1, score: 95, maxScore: 100 },
        { quizId: 2, score: 88, maxScore: 100 },
        { quizId: 3, score: 91, maxScore: 100 }
      ],
      assignmentSubmissions: [
        { assignmentId: 1, submitted: true, grade: 94 },
        { assignmentId: 2, submitted: true, grade: 89 }
      ],
      certificateIssued: true,
      certificateIssuedAt: '2024-01-14T16:00:00Z',
      certificateSerial: 'CERT-2024-001',
      createdAt: '2024-01-05T11:00:00Z',
      updatedAt: '2024-01-14T16:00:00Z'
    },
    {
      id: 3,
      userId: 3,
      user: {
        id: 3,
        firstName: 'Robert',
        lastName: 'Johnson',
        email: 'robert.j@example.com',
        avatar: null
      },
      courseId: 1,
      course: {
        id: 1,
        title: 'Introduction to Web Development',
        slug: 'intro-web-dev',
        thumbnail: null
      },
      lessonId: 2,
      lesson: {
        id: 2,
        title: 'CSS Fundamentals',
        type: 'video'
      },
      progress: 45,
      completed: false,
      completedAt: null,
      lastAccessedAt: '2024-01-12T14:20:00Z',
      timeSpent: 1200, // in seconds
      totalLessonsCompleted: 3,
      totalLessons: 12,
      quizScores: [
        { quizId: 1, score: 78, maxScore: 100 }
      ],
      assignmentSubmissions: [],
      certificateIssued: false,
      certificateIssuedAt: null,
      certificateSerial: null,
      createdAt: '2024-01-08T10:15:00Z',
      updatedAt: '2024-01-12T14:20:00Z'
    },
    {
      id: 4,
      userId: 4,
      user: {
        id: 4,
        firstName: 'Emily',
        lastName: 'Davis',
        email: 'emily.d@example.com',
        avatar: null
      },
      courseId: 3,
      course: {
        id: 3,
        title: 'Python for Beginners',
        slug: 'python-beginners',
        thumbnail: null
      },
      lessonId: 7,
      lesson: {
        id: 7,
        title: 'Functions and Modules',
        type: 'document'
      },
      progress: 60,
      completed: false,
      completedAt: null,
      lastAccessedAt: '2024-01-13T09:15:00Z',
      timeSpent: 2400, // in seconds
      totalLessonsCompleted: 6,
      totalLessons: 15,
      quizScores: [
        { quizId: 1, score: 82, maxScore: 100 },
        { quizId: 2, score: 76, maxScore: 100 }
      ],
      assignmentSubmissions: [
        { assignmentId: 1, submitted: true, grade: 85 }
      ],
      certificateIssued: false,
      certificateIssuedAt: null,
      certificateSerial: null,
      createdAt: '2024-01-06T08:30:00Z',
      updatedAt: '2024-01-13T09:15:00Z'
    },
    {
      id: 5,
      userId: 5,
      user: {
        id: 5,
        firstName: 'Michael',
        lastName: 'Brown',
        email: 'michael.b@example.com',
        avatar: null
      },
      courseId: 2,
      course: {
        id: 2,
        title: 'Advanced JavaScript Concepts',
        slug: 'advanced-js',
        thumbnail: null
      },
      lessonId: 4,
      lesson: {
        id: 4,
        title: 'DOM Manipulation',
        type: 'video'
      },
      progress: 30,
      completed: false,
      completedAt: null,
      lastAccessedAt: '2024-01-11T16:45:00Z',
      timeSpent: 900, // in seconds
      totalLessonsCompleted: 2,
      totalLessons: 10,
      quizScores: [
        { quizId: 1, score: 72, maxScore: 100 }
      ],
      assignmentSubmissions: [],
      certificateIssued: false,
      certificateIssuedAt: null,
      certificateSerial: null,
      createdAt: '2024-01-09T12:00:00Z',
      updatedAt: '2024-01-11T16:45:00Z'
    }
  ];

  // Fetch course progress from API
  const fetchProgress = async (page = 1, search = '', courseId = '') => {
    setLoading(true);
    try {
      const response = await api.get('/v1/lms/progress', {
        params: {
          limit: itemsPerPage,
          page,
          search,
          courseId
        }
      });

      if (response.data && response.data.data) {
        setProgress(response.data.data);
      } else {
        // Fallback to mock data if API returns empty
        setProgress(mockProgress);
      }
    } catch (error) {
      console.error('Error fetching course progress:', error);
      // Fallback to mock data on error
      setProgress(mockProgress);
      toast.error('Failed to load progress, showing demo data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress(currentPage, searchTerm, selectedCourse);
  }, []);

  // Handle search and filter changes with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProgress(1, searchTerm, selectedCourse);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, selectedCourse]);

  // Filter progress based on search term and course (client-side for demo)
  const filteredProgress = progress.filter(progressItem => {
    const matchesSearch = progressItem.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         progressItem.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         progressItem.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         progressItem.course?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = selectedCourse ? progressItem.course?.id?.toString() === selectedCourse : true;
    return matchesSearch && matchesCourse;
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProgress.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProgress.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    fetchProgress(pageNumber, searchTerm, selectedCourse);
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
          <h1 className="text-2xl font-bold text-gray-900">Course Progress</h1>
          <p className="text-gray-600">Track student progress in courses</p>
        </div>
        <Link 
          to="/admin/education/progress/create" 
          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <FiPlus className="mr-2" />
          Add Progress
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
                placeholder="Search students or courses..."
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

      {/* Progress Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lessons</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time Spent</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentItems.map((progressItem) => (
                <tr key={progressItem.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <FiUser className="text-gray-500" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {progressItem.user.firstName} {progressItem.user.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{progressItem.user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{progressItem.course.title}</div>
                    <div className="text-sm text-gray-500">{progressItem.lesson.title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2.5 mr-2">
                        <div 
                          className="bg-indigo-600 h-2.5 rounded-full" 
                          style={{ width: `${progressItem.progress}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-900">{progressItem.progress}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {progressItem.totalLessonsCompleted}/{progressItem.totalLessons}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {progressItem.completed ? (
                        <FiCheck className="text-green-500 mr-1" />
                      ) : (
                        <FiClock className="text-yellow-500 mr-1" />
                      )}
                      <span>{progressItem.completed ? 'Completed' : 'In Progress'}</span>
                    </div>
                    {progressItem.certificateIssued && (
                      <div className="text-xs text-green-600 mt-1">Certificate Issued</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {Math.floor(progressItem.timeSpent / 60)} min
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <Link to={`/admin/education/progress/${progressItem.id}/view`} className="text-indigo-600 hover:text-indigo-900">
                        <FiEye />
                      </Link>
                      <Link to={`/admin/education/progress/${progressItem.id}/edit`} className="text-green-600 hover:text-green-900">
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
              <span className="font-medium">{Math.min(indexOfLastItem, filteredProgress.length)}</span> of{' '}
              <span className="font-medium">{filteredProgress.length}</span> results
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-1 rounded-md text-sm ${
                  currentPage === 1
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
                  className={`px-3 py-1 rounded-md text-sm ${
                    currentPage === i + 1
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
                className={`px-3 py-1 rounded-md text-sm ${
                  currentPage === totalPages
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

export default CourseProgress;