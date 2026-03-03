import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '..');

class ContentDashboard {
  constructor() {
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupMiddleware() {
    this.app.use(express.static(path.join(__dirname, '../public')));
  }

  setupRoutes() {
    // Main dashboard route
    this.app.get('/dashboard', async (req, res) => {
      try {
        const dashboardData = await this.getDashboardData();
        const html = this.generateDashboardHTML(dashboardData);
        res.send(html);
      } catch (error) {
        res.status(500).send(`Dashboard error: ${error.message}`);
      }
    });

    // API endpoint for real-time data
    this.app.get('/api/dashboard-data', async (req, res) => {
      try {
        const data = await this.getDashboardData();
        res.json(data);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({ 
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
      });
    });
  }

  async getDashboardData() {
    const fs = await import('fs/promises');
    
    try {
      // Load opportunities and generated content
      let opportunities, generated;
      
      try {
        const opportunitiesData = await fs.readFile(path.join(projectRoot, 'data/content-opportunities.json'), 'utf8');
        opportunities = JSON.parse(opportunitiesData);
      } catch (error) {
        opportunities = { 
          opportunities: [],
          lastUpdated: null,
          totalScanned: 0
        };
      }
      
      try {
        const generatedData = await fs.readFile(path.join(projectRoot, 'data/generated-content.json'), 'utf8');
        generated = JSON.parse(generatedData);
      } catch (error) {
        generated = { 
          content: [],
          count: 0,
          generated: null
        };
      }

      // Calculate statistics
      const stats = {
        totalOpportunities: opportunities.opportunities?.length || 0,
        totalGenerated: generated.content?.length || 0,
        lastMonitoring: opportunities.lastUpdated,
        lastGeneration: generated.generated,
        sitesMonitored: 3, // webmcpguide, realreviews, tankremovers
        avgQualityScore: this.calculateAverageQuality(generated.content),
        totalWordCount: this.calculateTotalWords(generated.content)
      };

      // Get site breakdown
      const siteBreakdown = this.getSiteBreakdown(opportunities.opportunities || []);
      const contentByDate = this.getContentByDate(generated.content || []);
      const priorityBreakdown = this.getPriorityBreakdown(opportunities.opportunities || []);

      return {
        stats,
        opportunities: (opportunities.opportunities || []).slice(0, 10),
        generated: (generated.content || []).slice(0, 10),
        siteBreakdown,
        contentByDate,
        priorityBreakdown,
        systemInfo: {
          nodeVersion: process.version,
          uptime: process.uptime(),
          memoryUsage: process.memoryUsage(),
          platform: process.platform
        }
      };

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      return {
        stats: {
          totalOpportunities: 0,
          totalGenerated: 0,
          lastMonitoring: null,
          lastGeneration: null,
          sitesMonitored: 3,
          avgQualityScore: 0,
          totalWordCount: 0
        },
        opportunities: [],
        generated: [],
        siteBreakdown: { webmcpguide: 0, realreviews: 0, tankremovers: 0 },
        contentByDate: {},
        priorityBreakdown: { high: 0, medium: 0, low: 0 },
        systemInfo: {
          nodeVersion: process.version,
          uptime: process.uptime(),
          memoryUsage: process.memoryUsage(),
          platform: process.platform
        },
        error: error.message
      };
    }
  }

  calculateAverageQuality(content = []) {
    if (!content.length) return 0;
    const scores = content
      .map(item => item.content?.metadata?.validation?.score)
      .filter(score => score !== undefined);
    
    if (!scores.length) return 0;
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }

  calculateTotalWords(content = []) {
    return content.reduce((total, item) => {
      const wordCount = item.content?.metadata?.validation?.wordCount || 0;
      return total + wordCount;
    }, 0);
  }

  getSiteBreakdown(opportunities) {
    const breakdown = { webmcpguide: 0, realreviews: 0, tankremovers: 0 };
    opportunities.forEach(opp => {
      if (breakdown.hasOwnProperty(opp.site)) {
        breakdown[opp.site]++;
      }
    });
    return breakdown;
  }

  getContentByDate(content) {
    const byDate = {};
    content.forEach(item => {
      const date = new Date(item.generated).toISOString().split('T')[0];
      byDate[date] = (byDate[date] || 0) + 1;
    });
    return byDate;
  }

  getPriorityBreakdown(opportunities) {
    const breakdown = { high: 0, medium: 0, low: 0 };
    opportunities.forEach(opp => {
      if (breakdown.hasOwnProperty(opp.priority)) {
        breakdown[opp.priority]++;
      }
    });
    return breakdown;
  }

  generateDashboardHTML(data) {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Multi-Site Content Engine Dashboard</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            color: #333;
        }

        .container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 20px;
        }

        .header {
            text-align: center;
            margin-bottom: 30px;
            color: white;
        }

        .header h1 {
            font-size: 2.5rem;
            margin-bottom: 10px;
            font-weight: 700;
        }

        .header p {
            font-size: 1.1rem;
            opacity: 0.9;
        }

        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }

        .stat-card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 15px;
            padding: 25px;
            text-align: center;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            transition: transform 0.3s ease;
        }

        .stat-card:hover {
            transform: translateY(-5px);
        }

        .stat-number {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 10px;
            background: linear-gradient(135deg, #667eea, #764ba2);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .stat-label {
            font-size: 0.9rem;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .charts-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }

        .chart-card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 15px;
            padding: 25px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .chart-title {
            font-size: 1.2rem;
            font-weight: 600;
            margin-bottom: 20px;
            color: #333;
        }

        .content-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 30px;
        }

        .content-card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 15px;
            padding: 25px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .content-title {
            font-size: 1.3rem;
            font-weight: 600;
            margin-bottom: 20px;
            color: #333;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .opportunity, .content-item {
            margin: 15px 0;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 8px;
            border-left: 4px solid #667eea;
        }

        .opportunity.priority-high {
            border-left-color: #e74c3c;
        }

        .opportunity.priority-medium {
            border-left-color: #f39c12;
        }

        .opportunity.priority-low {
            border-left-color: #27ae60;
        }

        .site-badge {
            display: inline-block;
            background: #667eea;
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.75rem;
            font-weight: 600;
            text-transform: uppercase;
            margin-right: 10px;
        }

        .priority-badge {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.75rem;
            font-weight: 600;
            text-transform: uppercase;
        }

        .priority-high {
            background: #e74c3c;
            color: white;
        }

        .priority-medium {
            background: #f39c12;
            color: white;
        }

        .priority-low {
            background: #27ae60;
            color: white;
        }

        .system-info {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 15px;
            padding: 25px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            margin-top: 20px;
        }

        .refresh-btn {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
            border: none;
            padding: 15px 20px;
            border-radius: 50px;
            cursor: pointer;
            font-weight: 600;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
            transition: transform 0.3s ease;
        }

        .refresh-btn:hover {
            transform: scale(1.05);
        }

        .last-updated {
            text-align: center;
            color: rgba(255, 255, 255, 0.8);
            margin-top: 20px;
            font-size: 0.9rem;
        }

        @media (max-width: 768px) {
            .content-grid {
                grid-template-columns: 1fr;
            }
            
            .charts-grid {
                grid-template-columns: 1fr;
            }
            
            .header h1 {
                font-size: 2rem;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🤖 Multi-Site Content Engine</h1>
            <p>Your 24/7 Digital Marketing Employee Dashboard</p>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-number">${data.stats.totalOpportunities}</div>
                <div class="stat-label">Opportunities Found</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${data.stats.totalGenerated}</div>
                <div class="stat-label">Articles Generated</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${data.stats.avgQualityScore}%</div>
                <div class="stat-label">Avg Quality Score</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${(data.stats.totalWordCount / 1000).toFixed(1)}K</div>
                <div class="stat-label">Total Words</div>
            </div>
        </div>

        <div class="charts-grid">
            <div class="chart-card">
                <div class="chart-title">📊 Content by Site</div>
                <canvas id="siteChart" width="400" height="300"></canvas>
            </div>
            <div class="chart-card">
                <div class="chart-title">🎯 Priority Breakdown</div>
                <canvas id="priorityChart" width="400" height="300"></canvas>
            </div>
        </div>

        <div class="content-grid">
            <div class="content-card">
                <div class="content-title">🎯 Recent Opportunities</div>
                ${data.opportunities.length > 0 ? data.opportunities.map(opp => `
                    <div class="opportunity priority-${opp.priority}">
                        <span class="site-badge">${opp.site.toUpperCase()}</span>
                        <span class="priority-badge priority-${opp.priority}">${opp.priority}</span>
                        <br><br>
                        <strong>${opp.title}</strong><br>
                        <small>${opp.description}</small>
                    </div>
                `).join('') : '<p style="color: #666; text-align: center; padding: 20px;">No opportunities detected yet. System monitoring in progress...</p>'}
            </div>

            <div class="content-card">
                <div class="content-title">✍️ Generated Content</div>
                ${data.generated.length > 0 ? data.generated.map(item => `
                    <div class="content-item">
                        <span class="site-badge">${item.opportunity.site.toUpperCase()}</span>
                        <br><br>
                        <strong>${item.opportunity.title}</strong><br>
                        <small>Generated: ${new Date(item.generated).toLocaleDateString()} • 
                        ${item.content.metadata?.validation?.wordCount || 'N/A'} words • 
                        Score: ${item.content.metadata?.validation?.score || 'N/A'}%</small>
                    </div>
                `).join('') : '<p style="color: #666; text-align: center; padding: 20px;">No content generated yet. First articles should appear within 12 hours.</p>'}
            </div>
        </div>

        <div class="system-info">
            <div class="chart-title">🖥️ System Information</div>
            <p><strong>Node.js:</strong> ${data.systemInfo.nodeVersion}</p>
            <p><strong>Platform:</strong> ${data.systemInfo.platform}</p>
            <p><strong>Uptime:</strong> ${Math.floor(data.systemInfo.uptime / 3600)}h ${Math.floor((data.systemInfo.uptime % 3600) / 60)}m</p>
            <p><strong>Memory:</strong> ${Math.round(data.systemInfo.memoryUsage.heapUsed / 1024 / 1024)}MB used</p>
            ${data.stats.lastMonitoring ? `<p><strong>Last Monitoring:</strong> ${new Date(data.stats.lastMonitoring).toLocaleString()}</p>` : ''}
            ${data.stats.lastGeneration ? `<p><strong>Last Generation:</strong> ${new Date(data.stats.lastGeneration).toLocaleString()}</p>` : ''}
        </div>

        <div class="last-updated">
            Last updated: ${new Date().toLocaleString()}
        </div>
    </div>

    <button class="refresh-btn" onclick="refreshDashboard()">🔄 Refresh</button>

    <script>
        // Site breakdown chart
        const siteCtx = document.getElementById('siteChart').getContext('2d');
        new Chart(siteCtx, {
            type: 'doughnut',
            data: {
                labels: ['WebMCPGuide', 'RealReviews360', 'TankRemovers'],
                datasets: [{
                    data: [${data.siteBreakdown.webmcpguide}, ${data.siteBreakdown.realreviews}, ${data.siteBreakdown.tankremovers}],
                    backgroundColor: ['#667eea', '#f093fb', '#ffecd2'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });

        // Priority breakdown chart
        const priorityCtx = document.getElementById('priorityChart').getContext('2d');
        new Chart(priorityCtx, {
            type: 'bar',
            data: {
                labels: ['High Priority', 'Medium Priority', 'Low Priority'],
                datasets: [{
                    label: 'Opportunities',
                    data: [${data.priorityBreakdown.high}, ${data.priorityBreakdown.medium}, ${data.priorityBreakdown.low}],
                    backgroundColor: ['#e74c3c', '#f39c12', '#27ae60'],
                    borderRadius: 8,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });

        // Auto refresh every 30 seconds
        setInterval(refreshDashboard, 30000);

        function refreshDashboard() {
            window.location.reload();
        }

        // Add some loading animations
        document.querySelectorAll('.stat-card').forEach((card, index) => {
            card.style.animationDelay = (index * 0.1) + 's';
            card.style.animation = 'fadeInUp 0.6s ease forwards';
        });

        // CSS animations
        const style = document.createElement('style');
        style.textContent = \`
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        \`;
        document.head.appendChild(style);
    </script>
</body>
</html>
    `;
  }

  start(port = 3000) {
    return new Promise((resolve) => {
      this.server = this.app.listen(port, () => {
        console.log(`📊 Content Engine Dashboard running on http://localhost:${port}/dashboard`);
        resolve();
      });
    });
  }

  stop() {
    if (this.server) {
      this.server.close();
    }
  }
}

// Run dashboard if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const dashboard = new ContentDashboard();
  const port = process.env.PORT || 3000;
  dashboard.start(port).then(() => {
    console.log(`🎨 Visual Dashboard running at http://localhost:${port}/dashboard`);
    console.log('Press Ctrl+C to stop');
  }).catch(error => {
    console.error('Failed to start dashboard:', error);
    process.exit(1);
  });

  process.on('SIGINT', () => {
    console.log('\n👋 Shutting down dashboard...');
    dashboard.stop();
    process.exit(0);
  });
}

export { ContentDashboard };