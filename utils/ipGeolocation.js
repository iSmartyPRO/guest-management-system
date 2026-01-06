const https = require('https')

// Cache for IP geolocation data (to avoid repeated API calls)
const ipCache = new Map()
const CACHE_TTL = 24 * 60 * 60 * 1000 // 24 hours

/**
 * Get geolocation data for IP address using ip-api.com
 * @param {string} ip - IP address
 * @returns {Promise<Object|null>} Geolocation data or null
 */
function getIpGeolocation(ip) {
  return new Promise((resolve) => {
    // Skip for localhost, private IPs, or unknown
    if (!ip || ip === 'unknown' || ip === '127.0.0.1' || ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.')) {
      return resolve(null)
    }

    // Check cache first
    const cached = ipCache.get(ip)
    if (cached && (Date.now() - cached.timestamp) < CACHE_TTL) {
      return resolve(cached.data)
    }

    // Use ip-api.com free API (no key required)
    // Format: http://ip-api.com/json/{ip}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as
    const url = `https://ip-api.com/json/${ip}?fields=status,message,country,countryCode,regionName,city,zip,lat,lon,timezone,isp,org,as`

    const request = https.get(url, { timeout: 3000 }, (res) => {
      let data = ''

      res.on('data', (chunk) => {
        data += chunk
      })

      res.on('end', () => {
        try {
          const result = JSON.parse(data)
          
          if (result.status === 'success') {
            const geolocation = {
              country: result.country || null,
              countryCode: result.countryCode || null,
              region: result.regionName || null,
              city: result.city || null,
              zip: result.zip || null,
              timezone: result.timezone || null,
              isp: result.isp || null,
              org: result.org || null,
              coordinates: result.lat && result.lon ? {
                lat: result.lat,
                lon: result.lon
              } : null
            }

            // Cache the result
            ipCache.set(ip, {
              data: geolocation,
              timestamp: Date.now()
            })

            resolve(geolocation)
          } else {
            resolve(null)
          }
        } catch (error) {
          console.error('Error parsing IP geolocation response:', error)
          resolve(null)
        }
      })
    }).on('error', (error) => {
      // Silently fail - don't break the main flow
      console.error('Error fetching IP geolocation:', error.message)
      resolve(null)
    })

    request.on('timeout', () => {
      request.destroy()
      resolve(null)
    })

    request.setTimeout(3000)
  })
}

/**
 * Format geolocation data as a readable string
 * @param {Object} geo - Geolocation data
 * @returns {string} Formatted string
 */
function formatGeolocation(geo) {
  if (!geo) return null

  const parts = []
  if (geo.city) parts.push(geo.city)
  if (geo.region) parts.push(geo.region)
  if (geo.country) parts.push(geo.country)
  
  const location = parts.length > 0 ? parts.join(', ') : null
  const provider = geo.isp || geo.org || null

  return {
    location,
    provider,
    timezone: geo.timezone
  }
}

module.exports = {
  getIpGeolocation,
  formatGeolocation
}

