const express = require("express")
const morgan = require("morgan")
const cors = require("cors")
const path = require("path")
const fs = require("fs")
const mongoose = require("mongoose")
const config = require("./config")

const app = express()

// Middleware
app.use(cors())
app.use(express.urlencoded({extended: true}))
app.use(express.json())
app.use(morgan('combined'))

// API Routes (must be before static files)
app.use("/api/guests", require("./routes/api/guests"))
app.use("/api/tables", require("./routes/api/tables"))
app.use("/api/auth", require("./routes/api/auth"))
app.use("/api/users", require("./routes/api/users"))
app.use("/api/activity-logs", require("./routes/api/activityLogs"))

// Check if build directory exists
const buildPath = path.join(__dirname, 'client/build')
const buildExists = fs.existsSync(buildPath) && fs.existsSync(path.join(buildPath, 'index.html'))

if (buildExists) {
  // Serve static files from React app
  app.use(express.static(buildPath))
  
  // Catch all handler: send back React's index.html file (must be last)
  app.get('*', (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'))
  })
} else {
  // If build doesn't exist, show message for non-API routes
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.status(404).send(`
        <html>
          <head><title>Build Required</title></head>
          <body style="font-family: Arial, sans-serif; padding: 40px; text-align: center;">
            <h1>React приложение не собрано</h1>
            <p>Для запуска приложения выполните:</p>
            <pre style="background: #f5f5f5; padding: 20px; display: inline-block; border-radius: 5px;">
cd client && npm install && npm run build
            </pre>
            <p style="margin-top: 20px;">Или запустите в режиме разработки:</p>
            <pre style="background: #f5f5f5; padding: 20px; display: inline-block; border-radius: 5px;">
cd client && npm start
            </pre>
            <p style="margin-top: 20px; color: #666;">
              API доступно по адресу: <a href="/api/guests">/api/guests</a>
            </p>
          </body>
        </html>
      `)
    }
  })
}

// Initialize admin user if it doesn't exist
async function initializeAdmin() {
  try {
    const User = require('./models/User')
    const { findUserByUsername } = require('./utils/userUtils')
    
    const adminExists = await findUserByUsername('admin')
    if (!adminExists) {
      const admin = new User({
        username: 'admin',
        password: 'admin',
        role: 'admin'
      })
      await admin.save()
      console.log('Admin user created (username: admin, password: admin)')
    }
  } catch (error) {
    console.error('Error initializing admin:', error)
  }
}

// MongoDB connection
mongoose.connect(config.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(async () => {
  console.log('MongoDB connected')
  await initializeAdmin()
})
.catch(err => console.error('MongoDB connection error:', err))

module.exports = app