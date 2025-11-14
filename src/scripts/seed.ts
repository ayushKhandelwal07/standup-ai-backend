import "dotenv/config";
import mongoose from "mongoose";
import { User } from "../Database/models/User";
import { Team } from "../Database/models/Team";
import { StandupEntry } from "../Database/models/StandupEntry";
import dotenv from "dotenv";

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/skillmine";

const standupTemplates = [
  {
    yesterday: [
      "Completed the user authentication module implementation. Fixed the login API endpoint to properly handle JWT token generation and validation. Also resolved the password hashing issue that was causing authentication failures.",
      "Implemented the real-time notification system using WebSocket connections. Created the notification service that handles push notifications for user actions. Integrated Redis pub/sub for scalable message distribution.",
      "Refactored the database query optimization for the user search functionality, reducing query time from 2 seconds to 200ms. Updated the error logging system to capture more detailed stack traces.",
      "Completed the user profile page redesign with responsive layout. Fixed accessibility issues by adding proper ARIA labels and keyboard navigation support. Collaborated with the design team to finalize the new UI mockups.",
      "Optimized the WebSocket connection handling to support 10,000+ concurrent connections. Implemented connection pooling and message queuing for better performance. Added monitoring and alerting for the notification service.",
      "Fixed critical bug in the payment processing flow that was causing transaction failures. Wrote comprehensive unit tests achieving 85% code coverage. Deployed the notification microservice to the staging environment.",
      "Started work on the dark mode implementation for the entire application. Created a theme context provider and updated all components to support theme switching. Ensured color contrast meets WCAG AA standards."
    ],
    today: [
      "Working on implementing the dashboard analytics feature. Need to create the data aggregation endpoints for user activity metrics. Will also start designing the frontend components for displaying charts and statistics.",
      "Continuing with the payment module improvements. Will implement retry logic for failed transactions and add better error handling. Need to write unit tests for the payment service.",
      "Starting work on the dark mode implementation for the entire application. Will create a theme context provider and update all components to support theme switching. Need to ensure color contrast meets WCAG AA standards.",
      "Optimizing the WebSocket connection handling to support 10,000+ concurrent connections. Will implement connection pooling and message queuing for better performance. Need to add monitoring and alerting for the notification service.",
      "Working on the API documentation for the payment endpoints. Will review code from the new team member and provide feedback. Planning to update the deployment scripts for production readiness.",
      "Continuing with the dark mode implementation. Will create API documentation and update the deployment scripts for production readiness. Need to fix the remaining accessibility issues identified in the audit report.",
      "Will continue working on the dashboard analytics feature. Planning to integrate the Chart.js library for data visualization. If time permits, will begin work on the notification system."
    ],
    blockers: [
      "None",
      "Waiting for API documentation from the backend team for the analytics endpoints. Need clarification on the data format for the metrics API.",
      "Infrastructure team is still setting up the Redis cluster for production. Need their approval before deploying to prod.",
      "Waiting for design assets for dark mode color palette. Need approval from product manager before proceeding.",
      "None",
      "None",
      "None"
    ]
  },
  {
    yesterday: [
      "Worked on fixing bugs in the authentication system. Did some testing and debugging. Had a meeting with the team about the new features.",
      "Fixed several issues with the payment processing. Updated some database queries. Reviewed pull requests from team members.",
      "Did some coding and fixed stuff. Worked on the project and made changes. Had a meeting with the team.",
      "Completed the notification service integration. Fixed WebSocket connection issues. Updated error handling in the API endpoints.",
      "Worked on the dashboard components. Fixed responsive layout issues. Started implementing the analytics charts.",
      "Fixed critical production bug that was affecting user login. Updated error messages. Deployed hotfix to production.",
      "Refactored the authentication middleware. Improved error handling. Added logging for debugging purposes."
    ],
    today: [
      "Will continue fixing bugs. Need to test the changes. Planning to work on the new feature.",
      "Will continue working on things. Need to finish some tasks and maybe start new features.",
      "Will continue working on the payment module. Need to add more error handling. Planning to write tests.",
      "Will continue with dashboard work. Need to fix remaining responsive issues. Planning to add more charts.",
      "Will review the code changes. Need to update documentation. Planning to deploy to staging.",
      "Will continue with authentication improvements. Need to add more security checks. Planning to update tests.",
      "Will work on the notification system. Need to test WebSocket connections. Planning to add error recovery."
    ],
    blockers: [
      "Some issues with the API. Need help from backend team.",
      "Some issues",
      "Waiting for API documentation.",
      "None",
      "Database connection issues in staging environment.",
      "None",
      "Need clarification on WebSocket requirements."
    ]
  },
  {
    yesterday: [
      "Implemented comprehensive user authentication module with JWT token management. Created middleware for route protection and role-based access control. Wrote extensive unit tests covering edge cases and security scenarios.",
      "Developed real-time notification system using WebSocket with Redis pub/sub architecture. Implemented connection management, message queuing, and automatic reconnection logic. Created monitoring dashboard for connection metrics.",
      "Optimized database queries for user search functionality, implementing full-text search with MongoDB indexes. Reduced average query time by 85%. Added caching layer using Redis for frequently accessed data.",
      "Completed full redesign of user profile page with mobile-first responsive design. Implemented accessibility features including screen reader support, keyboard navigation, and ARIA labels. Conducted accessibility audit and fixed all WCAG AA compliance issues.",
      "Built comprehensive analytics dashboard with real-time data visualization. Integrated Chart.js for interactive charts showing user activity, engagement metrics, and system performance. Created data aggregation pipeline for efficient querying.",
      "Fixed critical security vulnerability in payment processing flow. Implemented proper input validation, SQL injection prevention, and XSS protection. Added comprehensive logging and monitoring for security events.",
      "Implemented dark mode across entire application with theme switching capability. Created theme context provider with persistence. Ensured all components meet color contrast requirements and accessibility standards."
    ],
    today: [
      "Will implement dashboard analytics feature with data aggregation endpoints. Plan to create RESTful API for user activity metrics. Will design frontend components using Chart.js for data visualization. Planning to add real-time updates using WebSocket.",
      "Will continue payment module improvements with retry logic for failed transactions. Plan to implement exponential backoff strategy. Will write comprehensive unit tests targeting 90% code coverage. Planning to update API documentation.",
      "Will continue dark mode implementation. Plan to update all remaining components to support theme switching. Will create theme configuration system. Planning to add user preference persistence in database.",
      "Will optimize WebSocket connection handling for 10,000+ concurrent connections. Plan to implement connection pooling and load balancing. Will add comprehensive monitoring using Prometheus. Planning to create alerting system for connection issues.",
      "Will create comprehensive API documentation using OpenAPI/Swagger. Plan to add interactive API explorer. Will review and provide feedback on new team member's code. Planning to update deployment scripts for CI/CD pipeline.",
      "Will continue dark mode implementation and fix remaining accessibility issues. Plan to conduct final accessibility audit. Will create user testing plan for theme switching. Planning to prepare for production deployment.",
      "Will continue dashboard analytics development. Plan to integrate additional chart types and filters. Will implement data export functionality. Planning to add scheduled report generation."
    ],
    blockers: [
      "None",
      "Waiting for API documentation from backend team. Need clarification on data format for metrics API. Waiting for approval on retry strategy design.",
      "Infrastructure team setting up Redis cluster. Need approval for production deployment. Waiting for security review of connection pooling implementation.",
      "Waiting for design assets for dark mode color palette. Need product manager approval on theme colors. Waiting for accessibility team review.",
      "None",
      "None",
      "None"
    ]
  },
  {
    yesterday: [
      "Fixed authentication bugs. Updated some code. Had meetings.",
      "Worked on payment processing. Fixed some issues. Reviewed code.",
      "Did some work on the project. Fixed bugs. Updated documentation.",
      "Completed notification service. Fixed WebSocket issues. Updated error handling.",
      "Worked on dashboard. Fixed layout problems. Started analytics.",
      "Fixed production bug. Updated error messages. Deployed fix.",
      "Refactored authentication. Improved error handling. Added logging."
    ],
    today: [
      "Will continue fixing bugs. Need to test. Will work on features.",
      "Will continue payment work. Need error handling. Will write tests.",
      "Will continue project work. Need to finish tasks. Will start new features.",
      "Will continue dashboard work. Need to fix issues. Will add charts.",
      "Will review changes. Need documentation. Will deploy to staging.",
      "Will continue authentication. Need security checks. Will update tests.",
      "Will work on notifications. Need to test. Will add error recovery."
    ],
    blockers: [
      "Too many bugs to fix. Need help.",
      "API issues. Need backend support.",
      "Overwhelmed with tasks. Need prioritization.",
      "None",
      "Database issues. Need DBA help.",
      "None",
      "Need clarification on requirements."
    ]
  },
  {
    yesterday: [
      "Completed user authentication module with JWT implementation. Fixed login endpoint issues. Resolved password hashing problems. Reviewed and merged 3 pull requests.",
      "Implemented real-time notification system using WebSocket. Created notification service. Integrated Redis for message distribution. Performed load testing.",
      "Optimized database queries for user search. Reduced query time significantly. Updated error logging system. Attended sprint planning meeting.",
      "Completed user profile page redesign. Fixed accessibility issues. Collaborated with design team. Helped debug production image upload issue.",
      "Started dark mode implementation. Created theme provider. Updated components for theme support. Fixed color contrast issues.",
      "Fixed critical payment processing bug. Implemented retry logic. Updated error handling. Conducted code review for team members.",
      "Refactored authentication middleware. Improved security. Added comprehensive logging. Updated API documentation."
    ],
    today: [
      "Will implement dashboard analytics. Need to create data aggregation endpoints. Will design frontend components. Planning to integrate Chart.js.",
      "Will continue payment improvements. Need to implement retry logic. Will add better error handling. Planning to write unit tests.",
      "Will continue dark mode work. Need to update all components. Will ensure accessibility compliance. Planning to add user preference storage.",
      "Will optimize WebSocket connections. Need to implement connection pooling. Will add monitoring. Planning to create alerting system.",
      "Will create API documentation. Need to update deployment scripts. Will review new team member code. Planning to provide feedback.",
      "Will continue dark mode implementation. Need to fix remaining issues. Will conduct accessibility audit. Planning to prepare for production.",
      "Will continue dashboard analytics. Need to integrate chart library. Will implement data export. Planning to add scheduled reports."
    ],
      blockers: [
        "Waiting for API documentation. Need clarification on data format.",
        "Infrastructure team setting up Redis. Need approval for production.",
        "Waiting for design assets. Need product manager approval.",
        "None",
        "None",
        "None",
        "None"
      ]
    },
    {
      yesterday: [
        "Completed initial setup and configuration of the development environment. Installed all required dependencies and configured the database connection. Set up authentication middleware and tested basic API endpoints.",
        "Implemented user registration and login functionality. Created password hashing utilities and JWT token generation. Tested authentication flow and fixed session management issues.",
        "Worked on API endpoint documentation using Swagger. Created comprehensive examples for all endpoints. Reviewed and updated error handling across the application.",
        "Fixed several bugs in the data validation layer. Improved input sanitization and added proper error messages. Conducted security audit and addressed potential vulnerabilities.",
        "Implemented caching mechanism using Redis for frequently accessed data. Optimized database queries and reduced response times. Added monitoring and logging for performance metrics.",
        "Completed integration testing for the payment processing module. Fixed transaction rollback issues and improved error recovery. Updated API documentation with new endpoints.",
        "Refactored the notification service to support multiple channels. Added email and SMS notification capabilities. Improved message queuing and delivery reliability."
      ],
      today: [
        "Will continue with API development. Need to implement rate limiting and add request validation. Planning to add comprehensive error handling and logging.",
        "Will work on improving the authentication system. Need to add multi-factor authentication support. Planning to implement session management improvements.",
        "Will continue with documentation updates. Need to add more code examples and improve API descriptions. Planning to create interactive API documentation.",
        "Will focus on security improvements. Need to implement additional security headers and CSRF protection. Planning to conduct another security audit.",
        "Will optimize the caching strategy. Need to implement cache invalidation logic. Planning to add cache monitoring and analytics.",
        "Will continue with payment module enhancements. Need to add support for multiple payment gateways. Planning to implement webhook handling for payment notifications.",
        "Will expand notification capabilities. Need to add push notification support. Planning to implement notification preferences and user settings."
      ],
      blockers: [
        "None",
        "Waiting for security team review of authentication changes. Need approval before deploying to production.",
        "Need clarification on API documentation requirements from product team.",
        "None",
        "Infrastructure team needs to provision additional Redis instances for caching.",
        "Waiting for payment gateway API credentials from finance team.",
        "None"
      ]
    }
  ];

const getDateString = (daysAgo: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  // Use local date string instead of UTC ISO string
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const generateAIAnalysis = (yesterdayWork: string, todayPlan: string, blockers: string) => {
  const isVague = yesterdayWork.toLowerCase().includes('some') || 
                   yesterdayWork.toLowerCase().includes('stuff') ||
                   yesterdayWork.toLowerCase().includes('things') ||
                   yesterdayWork.length < 50;

  const emotionalTone = blockers.toLowerCase().includes('overwhelmed') || 
                        blockers.toLowerCase().includes('too many') ? 'overwhelmed' :
                        blockers.toLowerCase().includes('frustrated') || 
                        blockers.toLowerCase().includes('issues') ? 'frustrated' : 'positive';

  const keyTasks = [];
  if (yesterdayWork.includes('authentication')) keyTasks.push('Authentication module');
  if (yesterdayWork.includes('notification')) keyTasks.push('Notification system');
  if (yesterdayWork.includes('payment')) keyTasks.push('Payment processing');
  if (yesterdayWork.includes('dashboard')) keyTasks.push('Dashboard development');
  if (yesterdayWork.includes('dark mode')) keyTasks.push('Dark mode implementation');
  if (yesterdayWork.includes('WebSocket')) keyTasks.push('WebSocket optimization');
  if (keyTasks.length === 0) keyTasks.push('General development work');

  const vagueSuggestions = isVague ? [
    "Be more specific about what you worked on",
    "Include concrete tasks and accomplishments",
    "Mention specific features or modules you touched"
  ] : [];

  return {
    keyTasks,
    isVague,
    vagueSuggestions,
    emotionalTone,
    summary: `Worked on ${keyTasks[0] || 'development tasks'}. ${emotionalTone === 'positive' ? 'Making good progress' : emotionalTone === 'frustrated' ? 'Facing some challenges' : 'Feeling overwhelmed with workload'}.`
  };
};

const seedDatabase = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    console.log("\nClearing existing data...");
    await User.deleteMany({});
    await Team.deleteMany({});
    await StandupEntry.deleteMany({});
    console.log("Cleared existing data");

    console.log("\nCreating users...");
    // Use create() instead of insertMany() to trigger pre-save hooks for password hashing
    const userData = [
      {
        name: "John Doe",
        email: "john.doe@example.com",
        password: "Password@123"
      },
      {
        name: "Jane Smith",
        email: "jane.smith@example.com",
        password: "Password@123"
      },
      {
        name: "Mike Johnson",
        email: "mike.johnson@example.com",
        password: "Password1@23"
      },
      {
        name: "Sarah Williams",
        email: "sarah.williams@example.com",
        password: "Password@123"
      },
      {
        name: "David Brown",
        email: "david.brown@example.com",
        password: "Password@123"
      },
      {
        name: "Test User",
        email: "test@example.com",
        password: "Test@1234"
      }
    ];
    
    const users = await Promise.all(
      userData.map(data => User.create(data))
    );
    console.log(`Created ${users.length} users`);

    console.log("\nCreating team...");
    const teamCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const team = await Team.create({
      name: "Development Team Alpha",
      description: "Main development team for the project",
      code: teamCode,
      members: users.map(u => u._id)
    });
    console.log(`Created team: ${team.name} (Code: ${teamCode})`);

    await User.updateMany(
      { _id: { $in: users.map(u => u._id) } },
      { $set: { team: team._id } }
    );
    console.log("Added users to team");

    console.log("\nCreating standup entries...");
    const standupEntries = [];

    for (let day = 0; day < 7; day++) {
      // Create date in local timezone to match backend
      const date = new Date();
      date.setDate(date.getDate() - day);
      date.setHours(0, 0, 0, 0); // Normalize to start of day in local timezone

      for (let userIndex = 0; userIndex < users.length; userIndex++) {
        const user = users[userIndex];
        const template = standupTemplates[userIndex];
        
        const templateIndex = day % template.yesterday.length;
        
        const yesterdayWork = template.yesterday[templateIndex];
        const todayPlan = template.today[templateIndex];
        const blockers = template.blockers[templateIndex];

        const aiAnalysis = generateAIAnalysis(yesterdayWork, todayPlan, blockers);

        standupEntries.push({
          user: user._id,
          team: team._id,
          date: date,
          yesterdayWork,
          todayPlan,
          blockers,
          aiAnalysis
        });
      }
    }

    await StandupEntry.insertMany(standupEntries);
    console.log(`Created ${standupEntries.length} standup entries (7 days × ${users.length} users)`);

    console.log("\n" + "=".repeat(50));
    console.log("Database seeding completed successfully!");
    console.log("=".repeat(50));
    console.log(`\nSummary:`);
    console.log(`- Users: ${users.length}`);
    console.log(`- Team: ${team.name} (Code: ${teamCode})`);
    console.log(`- Standup Entries: ${standupEntries.length}`);
    console.log(`\nTest Credentials:`);
    users.forEach((user, index) => {
      const password = user.email === "test@example.com" ? "Test@1234" : "Password@123";
      console.log(`${index + 1}. ${user.name} - ${user.email} / ${password}`);
    });
    console.log(`\nTeam Code: ${teamCode}`);
    console.log("\n" + "=".repeat(50));

    await mongoose.connection.close();
    console.log("\nDatabase connection closed");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

// Run seed script
seedDatabase();

