# 🚀 Setup Guide - AI Home Appliance Manager

This guide will help you set up and run the AI Home Appliance Manager on your system.

## 📋 Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js** (version 14 or higher)
  - Download from [nodejs.org](https://nodejs.org/)
  - Verify installation: `node --version`
  - Verify npm: `npm --version`

- **Git** (for cloning the repository)
  - Download from [git-scm.com](https://git-scm.com/)
  - Verify installation: `git --version`

## 🔧 Installation Steps

### Step 1: Clone the Repository
```bash
# Clone the repository to your desired location
git clone <repository-url>
cd ai-home-appliance-manager
```

### Step 2: Install Backend Dependencies
```bash
# Install server-side dependencies
npm install
```

### Step 3: Install Frontend Dependencies
```bash
# Navigate to client directory and install React dependencies
cd client
npm install
cd ..
```

### Step 4: Environment Configuration
Create a `.env` file in the root directory:
```bash
# Create environment file
touch .env
```

Add the following content to `.env`:
```env
PORT=5000
NODE_ENV=development
```

## 🚀 Running the Application

### Development Mode

1. **Start the Backend Server**
   ```bash
   # From the root directory
   npm start
   ```
   The server will start on `http://localhost:5000`

2. **Start the Frontend Development Server**
   ```bash
   # Open a new terminal and run
   npm run client
   ```
   The React app will start on `http://localhost:3000`

### Production Mode

1. **Build the Frontend**
   ```bash
   npm run build
   ```

2. **Start the Production Server**
   ```bash
   NODE_ENV=production npm start
   ```

## 🌐 Accessing the Application

- **Frontend**: Open your browser and navigate to `http://localhost:3000`
- **Backend API**: Available at `http://localhost:5000/api/`
- **WebSocket**: Real-time updates via `ws://localhost:5000`

## 🧪 Testing the System

### 1. Basic Functionality Test
1. Open the application in your browser
2. Navigate to the **Dashboard** tab
3. Verify that sensor data is displaying
4. Check that appliances show their current status

### 2. AI Decision Testing
1. Go to the **Control Panel** tab
2. Adjust the outside temperature to 35°C
3. Observe the AI's response (AC should turn on)
4. Check the **Dashboard** for AI reasoning

### 3. Manual Control Testing
1. In the **Control Panel**, use manual controls
2. Turn appliances on/off manually
3. Adjust settings like temperature and fan speed
4. Verify changes are reflected in real-time

### 4. Analytics Testing
1. Navigate to the **Analytics** tab
2. Generate some activity by changing settings
3. View the charts and historical data
4. Check different time ranges

## 🔧 Troubleshooting

### Common Issues

#### Port Already in Use
```bash
# Error: Port 5000 is already in use
# Solution: Change the port in .env file
PORT=5001
```

#### Node Modules Issues
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
cd client
rm -rf node_modules package-lock.json
npm install
```

#### Frontend Build Issues
```bash
# Clear React build cache
cd client
rm -rf build
npm run build
```

#### WebSocket Connection Issues
- Ensure both frontend and backend are running
- Check firewall settings
- Verify port 5000 is accessible

### Performance Issues

#### Slow Response Times
- Check system resources (CPU, RAM)
- Close unnecessary applications
- Restart the development servers

#### Memory Issues
- Restart the Node.js server
- Clear browser cache
- Check for memory leaks in browser dev tools

## 📊 System Requirements

### Minimum Requirements
- **CPU**: 2 cores, 2.0 GHz
- **RAM**: 4 GB
- **Storage**: 1 GB free space
- **Network**: Internet connection for package installation

### Recommended Requirements
- **CPU**: 4 cores, 3.0 GHz
- **RAM**: 8 GB
- **Storage**: 2 GB free space
- **Network**: Stable internet connection

## 🔒 Security Considerations

### Development Environment
- The application runs on localhost by default
- No external network access required
- All data stays on your local machine

### Production Environment
- Use HTTPS for secure connections
- Implement authentication if needed
- Configure firewall rules
- Regular security updates

## 📱 Browser Compatibility

### Supported Browsers
- **Chrome** (version 80+)
- **Firefox** (version 75+)
- **Safari** (version 13+)
- **Edge** (version 80+)

### Mobile Support
- Responsive design works on tablets and phones
- Touch-friendly interface
- Optimized for mobile browsers

## 🚀 Advanced Configuration

### Custom Port Configuration
```bash
# Backend port
PORT=5000

# Frontend port (in client/package.json)
"scripts": {
  "start": "PORT=3000 react-scripts start"
}
```

### Database Integration (Future)
```javascript
// Example MongoDB connection
const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/smarthome');
```

### Real IoT Device Integration
```javascript
// Example MQTT integration
const mqtt = require('mqtt');
const client = mqtt.connect('mqtt://localhost:1883');
```

## 📈 Monitoring and Logging

### Application Logs
- Server logs: Check console output
- Error logs: Browser developer tools
- Performance: Browser performance tab

### Health Checks
- API endpoint: `GET /api/status`
- WebSocket: Connection status in browser
- Frontend: React development tools

## 🔄 Updates and Maintenance

### Updating Dependencies
```bash
# Update backend dependencies
npm update

# Update frontend dependencies
cd client
npm update
```

### Code Updates
```bash
# Pull latest changes
git pull origin main

# Reinstall dependencies if needed
npm install
cd client && npm install
```

## 📞 Support

### Getting Help
1. Check this setup guide
2. Review the README.md file
3. Check browser console for errors
4. Verify all prerequisites are installed
5. Create an issue in the repository

### Common Commands Reference
```bash
# Start development servers
npm start              # Backend
npm run client         # Frontend

# Build for production
npm run build

# Install dependencies
npm install            # Backend
cd client && npm install  # Frontend

# Check versions
node --version
npm --version
```

## ✅ Verification Checklist

Before considering the setup complete, verify:

- [ ] Node.js is installed and working
- [ ] All dependencies are installed
- [ ] Backend server starts without errors
- [ ] Frontend application loads in browser
- [ ] WebSocket connection is established
- [ ] AI agent makes decisions
- [ ] Manual controls work
- [ ] Analytics display data
- [ ] All tabs function properly

---

**🎉 Congratulations! Your AI Home Appliance Manager is now ready to use!**
