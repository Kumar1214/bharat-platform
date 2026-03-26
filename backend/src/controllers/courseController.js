const Course = require('../models/Course');
const Category = require('../models/Category');
const User = require('../models/User');
const CourseCurriculum = require('../models/CourseCurriculum');
const CourseLesson = require('../models/CourseLesson');
const Review = require('../models/Review');
const CourseProgress = require('../models/CourseProgress');
const OrderItem = require('../models/OrderItem');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Public
exports.getCourses = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = '-createdAt',
      category,
      instructor,
      level,
      language,
      minPrice,
      maxPrice,
      search,
      featured,
      trending,
      popular,
      bestSeller,
      status = 'published'
    } = req.query;

    // Build query object
    const query = { status };

    if (category) {
      const categoryRecord = await Category.findOne({ where: { slug: category } });
      if (categoryRecord) {
        query.categoryId = categoryRecord.id;
      }
    }

    if (instructor) {
      const instructorRecord = await User.findOne({
        where: {
          [Op.or]: [
            { id: instructor },
            { email: instructor }
          ],
          role: 'instructor'
        }
      });
      if (instructorRecord) {
        query.instructorId = instructorRecord.id;
      }
    }

    if (level) {
      query.level = level;
    }

    if (language) {
      query.language = language;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) query.price[Op.lte] = parseFloat(maxPrice);
    }

    if (featured) {
      query.isFeatured = featured === 'true';
    }

    if (trending) {
      query.isTrending = trending === 'true';
    }

    if (popular) {
      query.isPopular = popular === 'true';
    }

    if (bestSeller) {
      query.isBestSeller = bestSeller === 'true';
    }

    if (search) {
      query[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { shortDescription: { [Op.like]: `%${search}%` } }
      ];
    }

    // Calculate pagination
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    // Determine sort order
    const sortArray = [];
    if (sort) {
      const sortDirection = sort.startsWith('-') ? 'DESC' : 'ASC';
      const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
      sortArray.push([sortField, sortDirection]);
    }

    // Find courses with associations
    const courses = await Course.findAndCountAll({
      where: query,
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        },
        {
          model: User,
          as: 'instructor',
          attributes: ['id', 'firstName', 'lastName', 'email', 'avatar', 'bio']
        }
      ],
      limit: parseInt(limit, 10),
      offset,
      order: sortArray
    });

    // Calculate pagination metadata
    const totalPages = Math.ceil(courses.count / parseInt(limit, 10));
    const hasNextPage = parseInt(page, 10) < totalPages;
    const hasPrevPage = parseInt(page, 10) > 1;

    res.status(200).json({
      success: true,
      count: courses.rows.length,
      total: courses.count,
      page: parseInt(page, 10),
      totalPages,
      hasNextPage,
      hasPrevPage,
      data: courses.rows
    });
  } catch (error) {
    logger.error(`Error getting courses: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching courses'
    });
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Public
exports.getCourse = async (req, res, next) => {
  try {
    const course = await Course.findByPk(req.params.id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        },
        {
          model: User,
          as: 'instructor',
          attributes: ['id', 'firstName', 'lastName', 'email', 'avatar', 'bio']
        },
        {
          model: CourseCurriculum,
          as: 'curriculum',
          include: [{
            model: CourseLesson,
            as: 'lessons',
            attributes: ['id', 'title', 'type', 'duration', 'isFree', 'sortOrder']
          }]
        },
        {
          model: Review,
          as: 'reviews',
          attributes: ['id', 'userId', 'rating', 'title', 'comment', 'createdAt'],
          where: { status: 'approved' },
          required: false
        }
      ]
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Update view count
    await course.update({ viewCount: course.viewCount + 1 });

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (error) {
    logger.error(`Error getting course: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching course'
    });
  }
};

// @desc    Create new course
// @route   POST /api/courses
// @access  Private/Instructor
exports.createCourse = async (req, res, next) => {
  try {
    const body = req.body;

    // Map frontend field names to backend model fields
    const courseData = {
      ...body,
      // Always use authenticated user as instructorId (NOT NULL constraint)
      instructorId: req.user.id,
      // Map image → previewImage if frontend sends 'image'
      previewImage: body.previewImage || body.image || null,
      // Map price fields: frontend may send mrp/salePrice instead of price/discountPrice
      price: parseFloat(body.price || body.mrp || 0),
      discountPrice: body.discountPrice !== undefined
        ? parseFloat(body.discountPrice)
        : (body.salePrice !== undefined ? parseFloat(body.salePrice) : null),
      // Ensure level matches ENUM values
      level: (body.level || 'beginner').toLowerCase().replace(/\s+/g, '_'),
      // Ensure status matches ENUM
      status: (body.status || 'draft').toLowerCase(),
    };

    // Remove frontend-only fields that don't exist on the model
    delete courseData.image;
    delete courseData.mrp;
    delete courseData.salePrice;
    delete courseData.instructor;

    // Create course
    const course = await Course.create(courseData);

    res.status(201).json({
      success: true,
      data: course
    });
  } catch (error) {
    logger.error(`Error creating course: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while creating course'
    });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private/Instructor
exports.updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByPk(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if user is the instructor
    if (req.user.role !== 'admin' && course.instructorId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this course'
      });
    }

    // Map frontend field names to backend model fields
    const body = req.body;
    const updateData = { ...body };

    // Map image → previewImage
    if (body.image !== undefined && body.previewImage === undefined) {
      updateData.previewImage = body.image;
    }
    // Map price fields
    if (body.mrp !== undefined && body.price === undefined) {
      updateData.price = parseFloat(body.mrp);
    }
    if (body.salePrice !== undefined && body.discountPrice === undefined) {
      updateData.discountPrice = parseFloat(body.salePrice);
    }
    // Normalize enums
    if (updateData.level) {
      updateData.level = updateData.level.toLowerCase().replace(/\s+/g, '_');
    }
    if (updateData.status) {
      updateData.status = updateData.status.toLowerCase();
    }

    // Remove frontend-only fields
    delete updateData.image;
    delete updateData.mrp;
    delete updateData.salePrice;
    delete updateData.instructor;

    // Update course
    const updatedCourse = await course.update(updateData);

    res.status(200).json({
      success: true,
      data: updatedCourse
    });
  } catch (error) {
    logger.error(`Error updating course: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while updating course'
    });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private/Instructor
exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByPk(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if user is the instructor
    if (req.user.role !== 'admin' && course.instructorId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this course'
      });
    }

    await course.destroy();

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully'
    });
  } catch (error) {
    logger.error(`Error deleting course: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting course'
    });
  }
};

// @desc    Get courses by instructor
// @route   GET /api/courses/instructor/:id
// @access  Public
exports.getCoursesByInstructor = async (req, res, next) => {
  try {
    const instructor = await User.findByPk(req.params.id, {
      where: { role: 'instructor' }
    });

    if (!instructor) {
      return res.status(404).json({
        success: false,
        message: 'Instructor not found'
      });
    }

    const courses = await Course.findAll({
      where: {
        instructorId: req.params.id,
        status: 'published'
      },
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        }
      ]
    });

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    logger.error(`Error getting courses by instructor: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching courses by instructor'
    });
  }
};

// @desc    Get courses by category
// @route   GET /api/courses/category/:slug
// @access  Public
exports.getCoursesByCategory = async (req, res, next) => {
  try {
    const category = await Category.findOne({ where: { slug: req.params.slug } });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const courses = await Course.findAll({
      where: {
        categoryId: category.id,
        status: 'published'
      },
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        },
        {
          model: User,
          as: 'instructor',
          attributes: ['id', 'firstName', 'lastName', 'email', 'avatar']
        }
      ]
    });

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    logger.error(`Error getting courses by category: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching courses by category'
    });
  }
};

// @desc    Get featured courses
// @route   GET /api/courses/featured
// @access  Public
exports.getFeaturedCourses = async (req, res, next) => {
  try {
    const courses = await Course.findAll({
      where: {
        isFeatured: true,
        status: 'published'
      },
      limit: 10,
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'slug']
        },
        {
          model: User,
          as: 'instructor',
          attributes: ['id', 'firstName', 'lastName', 'email', 'avatar']
        }
      ]
    });

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    logger.error(`Error getting featured courses: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching featured courses'
    });
  }
};

// @desc    Get enrolled courses for user
// @route   GET /api/courses/enrolled
// @access  Private
exports.getEnrolledCourses = async (req, res, next) => {
  try {
    // Find order items that contain courses for this user
    const orderItems = await OrderItem.findAll({
      where: {
        userId: req.user.id,
        type: 'course'
      },
      include: [{
        model: Course,
        as: 'course',
        include: [
          {
            model: Category,
            as: 'category',
            attributes: ['id', 'name', 'slug']
          },
          {
            model: User,
            as: 'instructor',
            attributes: ['id', 'firstName', 'lastName', 'email', 'avatar']
          }
        ]
      }]
    });

    const courses = orderItems.map(item => item.course);

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    logger.error(`Error getting enrolled courses: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching enrolled courses'
    });
  }
};

// @desc    Get course progress for user
// @route   GET /api/courses/:id/progress
// @access  Private
exports.getCourseProgress = async (req, res, next) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const progress = await CourseProgress.findOne({
      where: {
        userId: req.user.id,
        courseId: req.params.id
      }
    });

    res.status(200).json({
      success: true,
      data: progress || { progress: 0, completed: false }
    });
  } catch (error) {
    logger.error(`Error getting course progress: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching course progress'
    });
  }
};

// @desc    Check if user is enrolled in a course
exports.checkEnrollment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const enrollment = await OrderItem.findOne({
            where: { courseId: id, userId }
        });

        const progress = await CourseProgress.findOne({
            where: { courseId: id, userId }
        });

        res.status(200).json({
            success: true,
            isEnrolled: !!(enrollment || progress)
        });
    } catch (error) {
        logger.error(`Error checking enrollment: ${error.message}`);
        res.status(500).json({
            success: false,
            message: 'Server error checking enrollment'
        });
    }
};