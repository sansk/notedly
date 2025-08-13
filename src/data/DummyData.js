/**
 * Dummy Data Generator for Notedly Application
 * Generates realistic sample notes for testing and demonstration
 */

export class DummyData {
  /**
   * Generate sample notes
   * @param {number} count - Number of notes to generate
   * @returns {Array} Array of note data objects
   */
  static generateNotes(count = 20) {
    const notes = [];
    const now = new Date();

    for (let i = 0; i < count; i++) {
      const noteData = this.generateSingleNote(i, now);
      notes.push(noteData);
    }

    return notes;
  }

  /**
   * Generate a single note
   * @param {number} index - Note index
   * @param {Date} baseDate - Base date for calculations
   * @returns {Object} Note data object
   */
  static generateSingleNote(index, baseDate) {
    const categories = ["work", "personal", "ideas", "research"];
    const category = categories[index % categories.length];

    const templates = this.getNoteTemplates();
    const template = templates[category][index % templates[category].length];

    // Generate random dates within the last 3 months
    const daysAgo = Math.floor(Math.random() * 90);
    const createdAt = new Date(baseDate);
    createdAt.setDate(baseDate.getDate() - daysAgo);

    // Updated date is between created date and now
    const updatedDaysAgo = Math.floor(Math.random() * daysAgo);
    const updatedAt = new Date(baseDate);
    updatedAt.setDate(baseDate.getDate() - updatedDaysAgo);

    return {
      title: template.title,
      content: template.content,
      category: category,
      tags: template.tags,
      editorType: "markdown",
      isFavorite: Math.random() < 0.2, // 20% chance of being favorite
      isArchived: Math.random() < 0.1, // 10% chance of being archived
      color: this.getRandomColor(),
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
    };
  }

  /**
   * Get note templates organized by category
   * @returns {Object} Templates organized by category
   */
  static getNoteTemplates() {
    return {
      work: [
        {
          title: "Project Kickoff Meeting Notes",
          content: `# Project Kickoff Meeting - Q1 2024

## Attendees
- Sarah Johnson (Project Manager)
- Mike Chen (Lead Developer)
- Lisa Rodriguez (Designer)
- Tom Wilson (QA Lead)

## Agenda Items

### 1. Project Overview
- **Goal**: Launch new customer portal by March 31st
- **Budget**: $150,000
- **Timeline**: 12 weeks

### 2. Key Milestones
- [ ] Requirements gathering (Week 1-2)
- [ ] Design phase (Week 3-4)
- [ ] Development sprint 1 (Week 5-7)
- [ ] Development sprint 2 (Week 8-10)
- [ ] Testing and QA (Week 11)
- [ ] Deployment (Week 12)

### 3. Risks and Mitigation
- **Risk**: Third-party API integration delays
- **Mitigation**: Start integration work early, have backup plan

### 4. Next Steps
1. Schedule requirements gathering sessions
2. Set up project repository
3. Create initial wireframes

## Action Items
- [ ] Sarah: Send calendar invites for requirements sessions
- [ ] Mike: Set up development environment
- [ ] Lisa: Create initial user journey maps
- [ ] Tom: Define testing strategy

*Meeting concluded at 3:30 PM*`,
          tags: ["meeting", "project", "kickoff", "planning"],
        },
        {
          title: "Weekly Team Standup",
          content: `# Weekly Standup - Week of Jan 15th

## Team Updates

### Development Team
**Mike Chen**
- ✅ Completed user authentication module
- 🔄 Working on dashboard API endpoints
- ⚠️ Blocked on database schema approval

**Jennifer Park**
- ✅ Finished responsive design for mobile
- 🔄 Implementing search functionality
- 📋 Next: User profile management

### Design Team
**Lisa Rodriguez**
- ✅ Delivered final mockups for admin panel
- 🔄 Working on icon set for new features
- 📋 Next: Accessibility audit

### QA Team
**Tom Wilson**
- ✅ Completed testing for login flow
- 🔄 Setting up automated test suite
- ⚠️ Need staging environment access

## Blockers
1. Database schema needs approval from architecture team
2. Staging environment not ready
3. Third-party API documentation incomplete

## Goals for Next Week
- Complete dashboard implementation
- Finish search functionality
- Set up CI/CD pipeline
- Resolve staging environment issues

**Next standup**: Monday 9:00 AM`,
          tags: ["standup", "team", "weekly", "updates"],
        },
        {
          title: "Performance Optimization Ideas",
          content: `# Performance Optimization Strategies

## Current Issues
- Page load time: 4.2 seconds (target: <2 seconds)
- Bundle size: 2.8MB (target: <1MB)
- Time to interactive: 6.1 seconds (target: <3 seconds)

## Optimization Strategies

### 1. Code Splitting
\`\`\`javascript
// Implement dynamic imports
const Dashboard = lazy(() => import('./Dashboard'));
const Editor = lazy(() => import('./Editor'));
\`\`\`

### 2. Image Optimization
- Convert images to WebP format
- Implement lazy loading
- Use responsive images with srcset
- Compress images (target: 80% quality)

### 3. Bundle Optimization
- Remove unused dependencies
- Tree shake unused code
- Use webpack-bundle-analyzer
- Implement proper caching strategies

### 4. Database Optimization
- Add indexes for frequently queried fields
- Implement query result caching
- Use database connection pooling
- Optimize N+1 queries

### 5. CDN Implementation
- Serve static assets from CDN
- Use edge caching for API responses
- Implement geographic distribution

## Implementation Priority
1. **High**: Code splitting and lazy loading
2. **High**: Image optimization
3. **Medium**: Bundle size reduction
4. **Medium**: Database indexing
5. **Low**: CDN implementation

## Success Metrics
- Page load time < 2 seconds
- Bundle size < 1MB
- Lighthouse score > 90
- User satisfaction > 95%`,
          tags: ["performance", "optimization", "web", "speed"],
        },
        {
          title: "API Documentation Review",
          content: `# API Documentation Review

## Endpoints to Review

### Authentication
- \`POST /api/auth/login\` ✅
- \`POST /api/auth/logout\` ✅
- \`POST /api/auth/refresh\` ⚠️ Missing examples
- \`GET /api/auth/me\` ❌ Not documented

### Users
- \`GET /api/users\` ✅
- \`POST /api/users\` ⚠️ Missing validation rules
- \`PUT /api/users/:id\` ✅
- \`DELETE /api/users/:id\` ❌ Missing error codes

### Notes
- \`GET /api/notes\` ✅
- \`POST /api/notes\` ✅
- \`PUT /api/notes/:id\` ✅
- \`DELETE /api/notes/:id\` ✅

## Issues Found

### 1. Missing Error Codes
Many endpoints don't document possible error responses:
- 400 Bad Request
- 401 Unauthorized
- 403 Forbidden
- 404 Not Found
- 500 Internal Server Error

### 2. Incomplete Examples
Several endpoints lack request/response examples:
- User creation payload
- Note update with partial data
- Error response format

### 3. Missing Rate Limiting Info
No documentation about:
- Rate limits per endpoint
- Rate limit headers
- Rate limit exceeded responses

## Action Items
- [ ] Add error code documentation
- [ ] Include comprehensive examples
- [ ] Document rate limiting
- [ ] Add authentication requirements
- [ ] Include pagination details
- [ ] Add API versioning strategy

## Timeline
- Week 1: Error codes and examples
- Week 2: Rate limiting and auth docs
- Week 3: Pagination and versioning
- Week 4: Review and publish`,
          tags: ["api", "documentation", "review", "endpoints"],
        },
      ],
      personal: [
        {
          title: "Weekend Trip Planning",
          content: `# Weekend Getaway to Portland

## Dates
**When**: March 15-17, 2024
**Duration**: 3 days, 2 nights

## Transportation
- ✈️ **Flight**: Depart Friday 6:00 PM, return Sunday 8:00 PM
- 🚗 **Car Rental**: Compact car from airport
- **Total Cost**: $320

## Accommodation
**Hotel**: The Nantucket
- **Address**: 123 SW Morrison St, Portland, OR
- **Check-in**: Friday 8:00 PM
- **Check-out**: Sunday 11:00 AM
- **Cost**: $180/night

## Itinerary

### Friday Evening
- 8:30 PM: Check into hotel
- 9:00 PM: Dinner at Le Pigeon (reservation confirmed)

### Saturday
- 9:00 AM: Breakfast at Tasty n Alder
- 10:30 AM: Powell's City of Books
- 12:00 PM: Lunch at Pok Pok
- 2:00 PM: Portland Art Museum
- 4:00 PM: Walk through Washington Park
- 6:00 PM: Food truck tour downtown
- 8:00 PM: Drinks at Multnomah Whiskey Library

### Sunday
- 9:00 AM: Brunch at Screen Door
- 11:00 AM: Check out of hotel
- 12:00 PM: Visit Saturday Market
- 2:00 PM: Coffee at Stumptown
- 4:00 PM: Head to airport

## Packing List
- [ ] Comfortable walking shoes
- [ ] Rain jacket (it's Portland!)
- [ ] Camera
- [ ] Phone charger
- [ ] Travel documents
- [ ] Casual clothes for 3 days

## Budget
- Flight: $320
- Hotel: $360
- Car rental: $150
- Food: $200
- Activities: $100
- **Total**: $1,130`,
          tags: ["travel", "weekend", "portland", "planning"],
        },
        {
          title: "Home Improvement Projects",
          content: `# Home Improvement To-Do List

## High Priority (This Month)

### Kitchen
- [ ] Fix leaky faucet in kitchen sink
- [ ] Replace burnt-out light bulb over island
- [ ] Organize pantry and add shelf labels
- [ ] Deep clean oven and stovetop

### Bathroom
- [ ] Re-caulk around bathtub
- [ ] Replace shower head (low water pressure)
- [ ] Install new towel hooks
- [ ] Touch up paint on walls

### Living Room
- [ ] Mount TV on wall (hide cables)
- [ ] Rearrange furniture for better flow
- [ ] Add blackout curtains to windows
- [ ] Fix squeaky floorboard near couch

## Medium Priority (Next 3 Months)

### Bedroom
- [ ] Paint accent wall behind bed
- [ ] Install ceiling fan
- [ ] Organize closet with new shelving
- [ ] Replace old carpet with hardwood

### Office
- [ ] Set up proper desk lighting
- [ ] Install floating shelves for books
- [ ] Improve cable management
- [ ] Add plants for better air quality

### Outdoor
- [ ] Power wash deck and apply stain
- [ ] Plant spring flowers in garden beds
- [ ] Repair fence gate latch
- [ ] Set up outdoor seating area

## Low Priority (Someday)

### Basement
- [ ] Finish basement for extra living space
- [ ] Install proper lighting
- [ ] Add insulation to walls
- [ ] Create storage solutions

### Garage
- [ ] Install garage door opener
- [ ] Add workbench and tool storage
- [ ] Organize seasonal items
- [ ] Improve ventilation

## Budget Estimates
- **High Priority**: $500
- **Medium Priority**: $2,500
- **Low Priority**: $8,000

## Notes
- Get quotes from contractors for major work
- Check if any projects need permits
- Consider DIY vs professional installation
- Shop around for best prices on materials`,
          tags: ["home", "improvement", "diy", "projects"],
        },
        {
          title: "Book Reading List 2024",
          content: `# 2024 Reading Challenge

**Goal**: Read 24 books this year (2 per month)
**Progress**: 6/24 books completed ✅

## Currently Reading
📖 **"Atomic Habits" by James Clear**
- Started: January 15th
- Progress: 60% complete
- Notes: Great insights on habit formation

## Completed Books

### January
1. ✅ **"The Seven Husbands of Evelyn Hugo"** - Taylor Jenkins Reid
   - Rating: ⭐⭐⭐⭐⭐
   - Notes: Captivating story, couldn't put it down

2. ✅ **"Educated"** - Tara Westover
   - Rating: ⭐⭐⭐⭐⭐
   - Notes: Powerful memoir about education and family

### February
3. ✅ **"The Midnight Library"** - Matt Haig
   - Rating: ⭐⭐⭐⭐
   - Notes: Thought-provoking concept about life choices

4. ✅ **"Klara and the Sun"** - Kazuo Ishiguro
   - Rating: ⭐⭐⭐⭐
   - Notes: Beautiful AI perspective, slow but meaningful

### March
5. ✅ **"Project Hail Mary"** - Andy Weir
   - Rating: ⭐⭐⭐⭐⭐
   - Notes: Amazing sci-fi, perfect blend of humor and science

6. ✅ **"The Thursday Murder Club"** - Richard Osman
   - Rating: ⭐⭐⭐⭐
   - Notes: Charming mystery with great characters

## Up Next (Priority Queue)
1. **"Dune"** - Frank Herbert
2. **"The Power of Now"** - Eckhart Tolle
3. **"Circe"** - Madeline Miller
4. **"The Silent Patient"** - Alex Michaelides
5. **"Becoming"** - Michelle Obama

## Want to Read (Backlog)
- "The Invisible Life of Addie LaRue" - V.E. Schwab
- "Where the Crawdads Sing" - Delia Owens
- "The Alchemist" - Paulo Coelho
- "1984" - George Orwell (re-read)
- "The Handmaid's Tale" - Margaret Atwood

## Reading Goals
- [ ] Read at least one non-fiction book per month
- [ ] Try a new genre (currently considering horror)
- [ ] Join a book club for discussions
- [ ] Write brief reviews for each book
- [ ] Donate books after reading to make space

## Favorite Quotes So Far
> "You are never too old to set another goal or to dream a new dream." - C.S. Lewis

> "The cave you fear to enter holds the treasure you seek." - Joseph Campbell`,
          tags: ["books", "reading", "challenge", "2024"],
        },
        {
          title: "Workout Routine",
          content: `# Weekly Workout Schedule

## Current Goals
- Build strength and endurance
- Lose 10 pounds by summer
- Improve flexibility
- Establish consistent routine

## Weekly Schedule

### Monday - Upper Body Strength
**Duration**: 45 minutes
- Warm-up: 5 min light cardio
- Push-ups: 3 sets of 12
- Dumbbell rows: 3 sets of 10
- Shoulder press: 3 sets of 10
- Bicep curls: 3 sets of 12
- Tricep dips: 3 sets of 10
- Cool-down: 5 min stretching

### Tuesday - Cardio
**Duration**: 30 minutes
- Treadmill: 20 minutes (intervals)
- Stationary bike: 10 minutes (steady pace)

### Wednesday - Lower Body Strength
**Duration**: 45 minutes
- Warm-up: 5 min light cardio
- Squats: 3 sets of 15
- Lunges: 3 sets of 12 each leg
- Deadlifts: 3 sets of 10
- Calf raises: 3 sets of 15
- Leg press: 3 sets of 12
- Cool-down: 5 min stretching

### Thursday - Yoga/Flexibility
**Duration**: 30 minutes
- Sun salutations
- Warrior poses
- Downward dog
- Child's pose
- Pigeon pose
- Savasana

### Friday - Full Body Circuit
**Duration**: 40 minutes
- Burpees: 3 sets of 8
- Mountain climbers: 3 sets of 20
- Plank: 3 sets of 30 seconds
- Jumping jacks: 3 sets of 30
- Russian twists: 3 sets of 20

### Weekend - Active Recovery
- Saturday: Long walk or hike
- Sunday: Light stretching or rest

## Progress Tracking
- **Week 1**: Completed 4/5 planned workouts
- **Week 2**: Completed 5/5 planned workouts ✅
- **Week 3**: Completed 3/5 planned workouts
- **Week 4**: Completed 5/5 planned workouts ✅

## Notes
- Increase weights when can complete all reps easily
- Focus on proper form over speed
- Stay hydrated during workouts
- Get adequate sleep for recovery
- Consider adding protein shake post-workout`,
          tags: ["fitness", "workout", "health", "routine"],
        },
      ],
      ideas: [
        {
          title: "App Idea: Local Community Helper",
          content: `# App Concept: NeighborHelp

## Problem Statement
People in local communities often need help with small tasks but don't know who to ask or how to find reliable help nearby.

## Solution
A mobile app that connects neighbors for mutual assistance with everyday tasks.

## Core Features

### For Help Seekers
- Post requests for help (moving furniture, pet sitting, grocery pickup)
- Set urgency level and time requirements
- Browse available helpers in the area
- Rate and review helpers after completion
- Secure in-app messaging

### For Helpers
- Browse help requests in their neighborhood
- Set availability and skills
- Build reputation through ratings
- Earn points or small payments
- Create recurring service offerings

### Community Features
- Neighborhood bulletin board
- Local event announcements
- Emergency assistance network
- Skill sharing marketplace
- Community challenges and goals

## Monetization Strategy
1. **Freemium Model**: Basic features free, premium features paid
2. **Transaction Fees**: Small percentage on paid services
3. **Local Business Partnerships**: Promoted listings for local services
4. **Premium Subscriptions**: Advanced features for power users

## Technical Requirements

### Frontend
- React Native for cross-platform mobile app
- Real-time messaging with Socket.io
- Maps integration (Google Maps API)
- Push notifications
- Offline capability for basic features

### Backend
- Node.js with Express
- PostgreSQL database
- Redis for caching
- AWS S3 for file storage
- Stripe for payments

### Security
- User verification system
- Background checks for certain services
- Secure payment processing
- Data encryption
- Privacy controls

## Target Market
- **Primary**: Suburban families (ages 25-45)
- **Secondary**: Elderly residents needing assistance
- **Tertiary**: College students and young professionals

## Competitive Analysis
- **TaskRabbit**: More professional, higher cost
- **Nextdoor**: Social focus, less task-oriented
- **Thumbtack**: Professional services, not neighbor-to-neighbor

## Unique Value Proposition
- Hyperlocal focus (within walking distance)
- Community building aspect
- Lower cost than professional services
- Mutual aid philosophy
- Emergency assistance network

## MVP Features (Phase 1)
- [ ] User registration and profiles
- [ ] Post and browse help requests
- [ ] Basic messaging system
- [ ] Location-based matching
- [ ] Simple rating system

## Future Enhancements (Phase 2+)
- [ ] Video calling for consultations
- [ ] Skill verification system
- [ ] Community events calendar
- [ ] Local business directory
- [ ] Gamification with badges and levels

## Success Metrics
- Monthly active users
- Number of completed tasks
- User retention rate
- Community engagement score
- Revenue per user

## Potential Challenges
- Building initial user base (chicken-and-egg problem)
- Ensuring user safety and trust
- Handling disputes between users
- Competing with established platforms
- Regulatory compliance for payments

## Next Steps
1. Conduct user interviews in target neighborhoods
2. Create detailed wireframes and user flows
3. Build MVP with core features
4. Test with small community group
5. Iterate based on feedback
6. Plan marketing strategy for launch`,
          tags: ["app", "community", "startup", "mobile"],
        },
        {
          title: "Blog Post Ideas",
          content: `# Blog Content Calendar - Q1 2024

## Content Themes
- **Technology Trends**: AI, Web Development, Mobile Apps
- **Productivity**: Tools, Techniques, Workflows
- **Career Development**: Skills, Networking, Growth
- **Personal Projects**: Side hustles, Learning journeys

## January Posts

### Week 1: "10 VS Code Extensions That Changed My Workflow"
**Status**: ✅ Published
- Thunder Client for API testing
- GitLens for Git insights
- Prettier for code formatting
- Live Server for local development
- Bracket Pair Colorizer
- Auto Rename Tag
- Path Intellisense
- REST Client
- Material Icon Theme
- Code Spell Checker

### Week 2: "Building a Personal Dashboard with React and APIs"
**Status**: 🔄 In Progress
- Weather widget with OpenWeather API
- News feed with News API
- Calendar integration with Google Calendar
- Task list with local storage
- Stock ticker with Alpha Vantage
- GitHub contribution graph

### Week 3: "The Art of Code Reviews: Best Practices"
**Status**: 📝 Outlined
- What to look for in code reviews
- How to give constructive feedback
- Common code review mistakes
- Tools for better code reviews
- Building a code review culture

### Week 4: "My Journey Learning TypeScript"
**Status**: 💭 Idea
- Why I decided to learn TypeScript
- Challenges faced during transition
- Benefits discovered along the way
- Resources that helped me learn
- Tips for JavaScript developers

## February Posts

### Week 1: "Automating Your Development Workflow with GitHub Actions"
**Topics to Cover**:
- Setting up CI/CD pipelines
- Automated testing and deployment
- Code quality checks
- Dependency updates
- Security scanning

### Week 2: "Building Accessible Web Applications"
**Topics to Cover**:
- WCAG guidelines overview
- Semantic HTML importance
- ARIA attributes and roles
- Color contrast and typography
- Testing with screen readers

### Week 3: "The Psychology of Productive Programming"
**Topics to Cover**:
- Flow state and deep work
- Managing cognitive load
- Taking effective breaks
- Environment optimization
- Dealing with imposter syndrome

### Week 4: "Creating a Design System from Scratch"
**Topics to Cover**:
- Design tokens and variables
- Component library structure
- Documentation strategies
- Version control for design
- Team adoption techniques

## March Posts

### Week 1: "Microservices vs Monoliths: When to Choose What"
### Week 2: "Building Real-time Applications with WebSockets"
### Week 3: "The Future of Web Development: Trends to Watch"
### Week 4: "Lessons Learned from My First Open Source Contribution"

## Content Ideas Backlog

### Technical Deep Dives
- "Understanding JavaScript Closures with Real Examples"
- "CSS Grid vs Flexbox: A Practical Comparison"
- "Database Indexing Strategies for Better Performance"
- "Implementing Authentication with JWT Tokens"
- "Docker for Frontend Developers"

### Career and Productivity
- "Negotiating Your First Developer Salary"
- "Building a Portfolio That Gets You Hired"
- "The Pomodoro Technique for Programmers"
- "Networking Tips for Introverted Developers"
- "Transitioning from Junior to Senior Developer"

### Personal Projects
- "Building a Weather App with React Native"
- "Creating a Chrome Extension for Productivity"
- "My Experience Building a SaaS Product"
- "Learning Machine Learning as a Web Developer"
- "Building a Personal Finance Tracker"

## Promotion Strategy
- Share on Twitter with relevant hashtags
- Post in developer communities (Dev.to, Hashnode)
- Submit to programming subreddits
- Share in Slack communities
- Email newsletter to subscribers

## Success Metrics
- Page views per post
- Time spent on page
- Social media shares
- Comments and engagement
- Email newsletter signups
- Backlinks from other sites

## Writing Schedule
- **Monday**: Research and outline
- **Tuesday-Wednesday**: Write first draft
- **Thursday**: Edit and revise
- **Friday**: Final review and publish
- **Weekend**: Promote and engage with readers`,
          tags: ["blog", "content", "writing", "tech"],
        },
        {
          title: "Side Project: Recipe Organizer",
          content: `# Recipe Organizer Web App

## Project Overview
A personal recipe management system to organize, search, and plan meals with family recipes and new discoveries.

## Core Features

### Recipe Management
- Add recipes manually or import from URLs
- Categorize by cuisine, meal type, dietary restrictions
- Tag system for easy searching
- Photo upload for each recipe
- Difficulty and time estimates
- Serving size calculator

### Meal Planning
- Weekly meal planner calendar
- Drag and drop recipes to days
- Automatic grocery list generation
- Nutritional information tracking
- Leftover management
- Meal prep suggestions

### Search and Discovery
- Advanced search with filters
- Random recipe suggestion
- Seasonal recipe recommendations
- Similar recipe finder
- Recently viewed recipes
- Favorite recipes collection

### Social Features
- Share recipes with family/friends
- Recipe rating and reviews
- Comment system for modifications
- Recipe collections/cookbooks
- Import recipes from other users
- Print-friendly recipe cards

## Technical Stack

### Frontend
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Forms**: React Hook Form
- **Routing**: React Router
- **UI Components**: Headless UI

### Backend
- **Runtime**: Node.js with Express
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: Auth0
- **File Storage**: Cloudinary
- **API**: GraphQL with Apollo

### DevOps
- **Hosting**: Vercel (frontend) + Railway (backend)
- **Database**: Supabase
- **Monitoring**: Sentry
- **Analytics**: Plausible
- **CI/CD**: GitHub Actions

## Database Schema

### Tables
- **Users**: id, email, name, preferences
- **Recipes**: id, title, description, instructions, prep_time, cook_time
- **Ingredients**: id, name, category, unit
- **Recipe_Ingredients**: recipe_id, ingredient_id, quantity, unit
- **Categories**: id, name, color
- **Tags**: id, name
- **Recipe_Tags**: recipe_id, tag_id
- **Meal_Plans**: id, user_id, date, meal_type, recipe_id
- **Reviews**: id, recipe_id, user_id, rating, comment

## User Stories

### As a home cook, I want to:
- Store all my family recipes in one place
- Easily search for recipes by ingredients I have
- Plan my weekly meals and generate shopping lists
- Scale recipes up or down based on serving size
- Share my favorite recipes with friends

### As a meal planner, I want to:
- See my weekly meal plan at a glance
- Get suggestions for balanced meals
- Track nutritional information
- Plan for dietary restrictions
- Reuse successful meal plans

## MVP Features (Phase 1)
- [ ] User authentication and profiles
- [ ] Add/edit/delete recipes
- [ ] Basic search functionality
- [ ] Simple meal planning calendar
- [ ] Grocery list generation
- [ ] Recipe import from URL

## Future Enhancements (Phase 2+)
- [ ] Mobile app (React Native)
- [ ] Barcode scanning for ingredients
- [ ] Voice-controlled recipe reading
- [ ] Integration with grocery delivery services
- [ ] AI-powered recipe suggestions
- [ ] Nutritional analysis and tracking
- [ ] Social features and recipe sharing
- [ ] Inventory management
- [ ] Cost tracking per recipe

## Monetization Ideas
- **Freemium Model**: Basic features free, premium for advanced features
- **Subscription**: Monthly/yearly for unlimited recipes and features
- **Affiliate Marketing**: Kitchen tools and ingredient recommendations
- **Premium Content**: Access to chef recipes and meal plans

## Marketing Strategy
- Content marketing with recipe blogs
- Social media presence (Instagram, TikTok)
- Partnerships with food bloggers
- SEO optimization for recipe searches
- Email newsletter with weekly meal ideas

## Success Metrics
- Monthly active users
- Recipes added per user
- Meal plans created
- User retention rate
- Recipe sharing frequency

## Timeline
- **Month 1**: Setup, authentication, basic CRUD
- **Month 2**: Search, categories, meal planning
- **Month 3**: Grocery lists, recipe import
- **Month 4**: Polish, testing, deployment
- **Month 5**: User feedback, iterations
- **Month 6**: Marketing and user acquisition

## Challenges and Solutions
- **Challenge**: Recipe import accuracy
  - **Solution**: Use multiple parsing libraries, manual review option

- **Challenge**: Ingredient standardization
  - **Solution**: Ingredient database with aliases and conversions

- **Challenge**: User adoption
  - **Solution**: Import from popular recipe sites, easy onboarding

## Learning Goals
- GraphQL API development
- Advanced React patterns
- Database design and optimization
- User experience design
- Product marketing`,
          tags: ["project", "recipe", "web-app", "food"],
        },
      ],
      research: [
        {
          title: "AI in Web Development Research",
          content: `# AI Tools and Techniques in Modern Web Development

## Research Overview
Investigating how artificial intelligence is transforming web development workflows, from code generation to testing and deployment.

## Current AI Tools in Development

### Code Generation
**GitHub Copilot**
- **Strengths**: Excellent autocomplete, understands context
- **Weaknesses**: Sometimes generates inefficient code
- **Use Cases**: Boilerplate code, function implementations
- **Cost**: $10/month for individuals

**Tabnine**
- **Strengths**: Works with multiple IDEs, privacy-focused
- **Weaknesses**: Less context-aware than Copilot
- **Use Cases**: Code completion, snippet generation
- **Cost**: Free tier available, $12/month for pro

**Amazon CodeWhisperer**
- **Strengths**: Free for individual use, AWS integration
- **Weaknesses**: Limited language support
- **Use Cases**: AWS-focused development
- **Cost**: Free for individuals

### Code Review and Quality
**DeepCode (now Snyk Code)**
- Static analysis with AI-powered suggestions
- Identifies security vulnerabilities
- Provides fix recommendations
- Integrates with CI/CD pipelines

**SonarQube with AI**
- Code quality analysis
- Technical debt assessment
- Automated code review comments
- Trend analysis and predictions

### Testing
**Testim**
- AI-powered test automation
- Self-healing tests that adapt to UI changes
- Visual testing capabilities
- Reduced test maintenance

**Applitools**
- Visual AI testing
- Cross-browser compatibility
- Automated visual regression testing
- AI-powered root cause analysis

## Emerging Trends

### 1. No-Code/Low-Code AI Platforms
- **Bubble**: Visual programming with AI assistance
- **Webflow**: Design-to-code with AI optimization
- **Framer**: AI-powered design tools

### 2. AI-Powered Design Systems
- Automatic component generation
- Design token optimization
- Accessibility compliance checking
- Brand consistency enforcement

### 3. Intelligent DevOps
- Predictive deployment failure detection
- Automated rollback decisions
- Resource optimization
- Security threat prediction

## Research Findings

### Developer Productivity Impact
- 73% of developers report increased productivity with AI tools
- Average time savings: 2.5 hours per day
- Most useful for: boilerplate code, debugging, documentation
- Least useful for: complex algorithm design, architecture decisions

### Code Quality Metrics
- 15% reduction in bugs with AI-assisted code review
- 25% faster code review process
- 40% improvement in test coverage
- 20% reduction in technical debt

## Implementation Recommendations

### For Individual Developers
1. Start with GitHub Copilot for code completion
2. Use AI-powered linting tools
3. Experiment with AI testing tools
4. Learn prompt engineering for better results

### For Teams
1. Establish AI tool usage guidelines
2. Train team on effective AI collaboration
3. Implement AI-powered code review processes
4. Monitor productivity and quality metrics

### For Organizations
1. Invest in AI tool licenses for development teams
2. Create AI governance policies
3. Measure ROI of AI tool adoption
4. Plan for future AI integration

## Future Research Areas
- AI-powered architecture design
- Automated performance optimization
- Intelligent debugging assistants
- AI-driven user experience optimization
- Predictive maintenance for applications

## Conclusion
AI is rapidly becoming an essential part of the web development toolkit. Early adopters are seeing significant productivity gains, but success requires thoughtful implementation and continuous learning.

## References
- GitHub Copilot Usage Statistics 2024
- Stack Overflow Developer Survey 2024
- AI in Software Development Report - McKinsey
- Developer Productivity Research - Google
- Future of Coding with AI - MIT Technology Review`,
          tags: ["ai", "research", "web-development", "productivity"],
        },
      ],
    };
  }

  /**
   * Get random color for notes
   * @returns {string} Hex color code
   */
  static getRandomColor() {
    const colors = [
      "#ffffff", // white
      "#fef3c7", // yellow-100
      "#dbeafe", // blue-100
      "#dcfce7", // green-100
      "#fce7f3", // pink-100
      "#f3e8ff", // purple-100
      "#fed7d7", // red-100
      "#e0f2fe", // cyan-100
    ];

    return colors[Math.floor(Math.random() * colors.length)];
  }
}

export default DummyData;
