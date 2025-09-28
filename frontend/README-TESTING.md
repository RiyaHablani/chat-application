# Frontend Testing Guide

This document provides comprehensive information about testing the MERN Chat App frontend.

## Test Structure

The frontend tests are organized as follows:

```
src/
├── __mocks__/                 # Mock files for external dependencies
├── components/                # Component tests
│   ├── Authentication/        # Login and Signup tests
│   ├── miscellaneous/         # Modal and drawer tests
│   └── userAvatar/           # User badge and list item tests
├── Context/                  # Context provider tests
├── Pages/                    # Page component tests
├── config/                   # Utility function tests
├── setupTests.js            # Test setup configuration
├── testUtils.js             # Custom test utilities
└── *.test.js                # Individual component tests
```

## Test Configuration

### Jest Configuration
- **Environment**: jsdom (simulates browser environment)
- **Setup**: `src/setupTests.js` runs before each test
- **Coverage**: 80% threshold for branches, functions, lines, and statements
- **Mocking**: Automatic mocking of CSS, images, and external libraries

### Test Utilities
- **Custom Render**: Wraps components with Chakra UI and React Router providers
- **Mock Data**: Predefined mock users, chats, and messages
- **API Mocking**: Axios requests are automatically mocked
- **Local Storage**: Mocked for testing authentication flows

## Running Tests

### Available Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run tests in CI mode
npm run test:ci

# Run tests with verbose output
npm run test:verbose

# Update snapshots
npm run test:update

# Run tests using custom script
node run-tests.js test:coverage
```

### Test Categories

#### 1. Component Tests
- **App.test.js**: Main application routing and structure
- **Homepage.test.js**: Authentication page with login/signup tabs
- **Chatpage.test.js**: Main chat interface layout
- **Login.test.js**: User authentication form
- **Signup.test.js**: User registration form
- **Chatbox.test.js**: Chat display container
- **MyChats.test.js**: Chat list sidebar
- **SingleChat.test.js**: Individual chat interface
- **ScrollableChat.test.js**: Message display component

#### 2. Context Tests
- **ChatProvider.test.js**: Global state management

#### 3. Utility Tests
- **ChatLogics.test.js**: Chat utility functions

#### 4. Modal Tests
- **ProfileModal.test.js**: User profile display
- **GroupChatModal.test.js**: Group chat creation
- **UpdateGroupChatModal.test.js**: Group chat management

#### 5. Avatar Tests
- **UserBadgeItem.test.js**: User badge display
- **UserListItem.test.js**: User list item display

## Test Coverage

The test suite covers:

### ✅ Authentication Flow
- Login form validation and submission
- Signup form validation and submission
- Guest user credentials
- Error handling for API failures
- Local storage management

### ✅ Chat Functionality
- Chat list display and selection
- Message sending and receiving
- Real-time typing indicators
- Group chat creation and management
- User search and addition

### ✅ UI Components
- Responsive design testing
- User interaction testing
- Form validation testing
- Modal and drawer functionality
- Loading states and error handling

### ✅ State Management
- Context provider functionality
- State updates and persistence
- User authentication state
- Chat and message state

### ✅ Utility Functions
- Chat logic calculations
- User data processing
- Message formatting
- Error handling

## Mocking Strategy

### External Dependencies
- **Axios**: API requests are mocked with predefined responses
- **Socket.io**: WebSocket connections are mocked
- **React Lottie**: Animation components are mocked
- **React Scrollable Feed**: Scrollable components are mocked
- **React Notification Badge**: Notification components are mocked

### Browser APIs
- **Local Storage**: Mocked for testing authentication
- **Session Storage**: Mocked for testing data persistence
- **Fetch API**: Mocked for testing image uploads
- **Match Media**: Mocked for responsive design testing

### Chakra UI
- **Toast**: Mocked for testing notifications
- **Disclosure**: Mocked for testing modal states
- **Router**: Mocked for testing navigation

## Test Data

### Mock Users
```javascript
const mockUser = {
  _id: '1',
  name: 'Test User',
  email: 'test@example.com',
  pic: 'https://example.com/pic.jpg',
  token: 'mock-token-123',
};
```

### Mock Chats
```javascript
const mockChat = {
  _id: 'chat1',
  chatName: 'Test Chat',
  isGroupChat: false,
  users: [/* user objects */],
  latestMessage: {/* message object */}
};
```

### Mock Messages
```javascript
const mockMessage = {
  _id: 'msg1',
  content: 'Test message',
  sender: {/* user object */},
  chat: 'chat1',
  createdAt: '2023-01-01T00:00:00.000Z'
};
```

## Best Practices

### 1. Test Organization
- Each component has its own test file
- Tests are grouped by functionality
- Descriptive test names explain the expected behavior

### 2. Test Isolation
- Each test is independent
- Mocks are reset between tests
- No shared state between tests

### 3. Coverage Goals
- **Branches**: 80% - Test all conditional logic
- **Functions**: 80% - Test all function calls
- **Lines**: 80% - Test all code paths
- **Statements**: 80% - Test all executable statements

### 4. Error Testing
- Test error scenarios and edge cases
- Verify error messages and handling
- Test network failures and timeouts

### 5. User Interaction Testing
- Test user input and form submission
- Test keyboard navigation
- Test accessibility features

## Debugging Tests

### Common Issues
1. **Async Operations**: Use `waitFor` for async operations
2. **Mocking**: Ensure mocks are properly configured
3. **Context**: Wrap components with required providers
4. **Timers**: Mock timers for testing timeouts

### Debug Commands
```bash
# Run specific test file
npm test -- --testPathPattern=Login.test.js

# Run tests with debug output
npm test -- --verbose

# Run tests in watch mode for debugging
npm run test:watch
```

## Continuous Integration

The test suite is configured for CI/CD with:
- **Coverage reporting**: Generates HTML and text coverage reports
- **Exit codes**: Proper exit codes for CI systems
- **Parallel execution**: Tests run in parallel for faster execution
- **Snapshot testing**: Visual regression testing for UI components

## Performance

- **Test execution time**: Optimized for fast feedback
- **Memory usage**: Efficient mock management
- **Parallel execution**: Tests run concurrently
- **Selective testing**: Run only changed tests in watch mode

## Maintenance

### Adding New Tests
1. Create test file following naming convention
2. Import required testing utilities
3. Write descriptive test cases
4. Ensure proper mocking
5. Update coverage thresholds if needed

### Updating Tests
1. Update tests when components change
2. Maintain test data consistency
3. Update mocks for new dependencies
4. Review coverage reports regularly

This comprehensive test suite ensures the reliability and maintainability of the MERN Chat App frontend.
