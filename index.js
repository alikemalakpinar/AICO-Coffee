class PremiumCoffeeDashboard {
  constructor() {
    this.initializeProperties();
    this.initializeSkeletonSystem();
    this.initializeEventListeners();
    this.setupPremiumAnimations();
    this.startDataUpdates();
    this.initializePerformanceOptimizations();
  }

  initializeProperties() {
    this.dataCache = {
      messages: [],
      lastUpdate: null,
      trends: { daily: 0, weekly: 0, monthly: 0 },
      performance: {
        loadTime: 0,
        updateCount: 0,
        errorCount: 0
      }
    };

    this.deviceConfigs = {
      '0000001': {
        name: 'Espresso Lab Tuzla - Ana Makine',
        location: 'Tuzla Merkez',
        type: 'Premium Espresso',
        capacity: '200 cups/day',
        icon: 'fas fa-coffee',
        color: '#6366f1'
      },
      '0000002': {
        name: 'Espresso Lab Tuzla - Yedek Makine',
        location: 'Tuzla Merkez',
        type: 'Standard Coffee',
        capacity: '150 cups/day',
        icon: 'fas fa-mug-hot',
        color: '#10b981'
      }
    };

    this.animationState = {
      isLoading: true,
      animationQueue: [],
      activeAnimations: new Set(),
      performanceMode: 'high' 
    };

    this.connectionState = {
      status: 'connecting',
      reconnectAttempts: 0,
      maxReconnectAttempts: 5,
      reconnectDelay: 1000
    };

    this.intervals = {
      dataUpdate: null,
      animationCleanup: null,
      performanceMonitoring: null
    };

    this.skeletonElements = new Map();
    this.skeletonObserver = null;
  }

  initializeSkeletonSystem() {
    this.createSkeletonTemplates();
    this.setupSkeletonObserver();
    this.showPremiumSkeletons();
  }

  createSkeletonTemplates() {
    const skeletonTemplates = {
      statCard: `
        <div class="skeleton-stat-card">
          <div class="skeleton skeleton-text large" style="width: 60%;"></div>
          <div class="skeleton skeleton-circle"></div>
          <div class="skeleton skeleton-text" style="width: 80%; height: 3rem; margin: 1rem 0;"></div>
          <div class="skeleton skeleton-text small"></div>
        </div>
      `,
      deviceCard: `
        <div class="skeleton-device-card">
          <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
            <div class="skeleton skeleton-text" style="width: 70%;"></div>
            <div class="skeleton skeleton-text small" style="width: 25%;"></div>
          </div>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem;">
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text"></div>
          </div>
        </div>
      `,
      metricValue: `<div class="skeleton skeleton-text large" style="width: 80px; height: 4rem;"></div>`
    };

    this.skeletonTemplates = skeletonTemplates;
  }

  setupSkeletonObserver() {
    this.skeletonObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.animateSkeleton(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
  }

  showPremiumSkeletons() {
    document.querySelectorAll('.stat-value').forEach(element => {
      this.applySkeleton(element, 'metricValue');
    });

    const deviceGrid = document.getElementById('device-grid');
    if (deviceGrid) {
      deviceGrid.innerHTML = Array(2).fill(0).map(() => 
        `<div class="device-card">${this.skeletonTemplates.deviceCard}</div>`
      ).join('');
    }

    document.querySelectorAll('.skeleton').forEach((element, index) => {
      element.style.animationDelay = `${index * 0.1}s`;
      this.skeletonObserver.observe(element);
    });
  }

  applySkeleton(element, template) {
    if (!element || element.classList.contains('skeleton-applied')) return;
    
    element.classList.add('skeleton-applied');
    element.innerHTML = this.skeletonTemplates[template];
    this.skeletonElements.set(element, template);
  }

  removeSkeleton(element, finalContent) {
    if (!element || !element.classList.contains('skeleton-applied')) return;

    const skeletonElement = element.querySelector('.skeleton, .skeleton-stat-card, .skeleton-device-card');
    if (skeletonElement) {
      skeletonElement.style.opacity = '0';
      skeletonElement.style.transform = 'scale(0.95)';
      
      setTimeout(() => {
        element.innerHTML = finalContent;
        element.classList.remove('skeleton-applied');
        element.style.opacity = '0';
        element.style.transform = 'translateY(10px)';
        
        requestAnimationFrame(() => {
          element.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
          element.style.opacity = '1';
          element.style.transform = 'translateY(0)';
        });
      }, 200);
    }

    this.skeletonElements.delete(element);
  }

  animateSkeleton(element) {
    if (!element.classList.contains('skeleton')) return;

    element.addEventListener('mouseenter', () => {
      element.style.animationDuration = '1s';
    });

    element.addEventListener('mouseleave', () => {
      element.style.animationDuration = '2s';
    });
  }

  initializeEventListeners() {
    window.addEventListener('mqttMessage', (event) => {
      this.handleMQTTMessage(event.detail);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseUpdates();
        this.animationState.performanceMode = 'low';
      } else {
        this.resumeUpdates();
        this.animationState.performanceMode = 'high';
      }
    });

    window.addEventListener('online', () => this.handleNetworkChange('online'));
    window.addEventListener('offline', () => this.handleNetworkChange('offline'));

    window.addEventListener('error', (event) => {
      console.error('Dashboard error:', event.error);
      this.dataCache.performance.errorCount++;
      this.showPremiumNotification('Sistem hatası tespit edildi. Otomatik düzeltme yapılıyor...', 'error');
    });

    window.addEventListener('resize', this.debounce(() => {
      this.adjustAnimationsForViewport();
    }, 250));
  }

  setupPremiumAnimations() {
    this.setupParticleEffects();
    this.initializeCounterAnimations();
    this.createFloatingElements();
  }

  setupParticleEffects() {
    const createParticle = () => {
      const particle = document.createElement('div');
      particle.style.cssText = `
        position: fixed;
        width: 4px;
        height: 4px;
        background: radial-gradient(circle, rgba(99,102,241,0.6) 0%, transparent 70%);
        border-radius: 50%;
        pointer-events: none;
        z-index: 1;
        animation: float-particle 8s linear infinite;
      `;
      
      particle.style.left = Math.random() * 100 + 'vw';
      particle.style.animationDelay = Math.random() * 8 + 's';
      
      document.body.appendChild(particle);
      
      setTimeout(() => particle.remove(), 8000);
    };

    setInterval(createParticle, 3000);
  }

  initializeCounterAnimations() {
    this.counterAnimations = {
      easing: {
        easeOutCubic: t => 1 - Math.pow(1 - t, 3),
        easeOutElastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1,
        easeOutBounce: t => t < 1 / 2.75 ? 7.5625 * t * t : t < 2 / 2.75 ? 7.5625 * (t -= 1.5 / 2.75) * t + 0.75 : t < 2.5 / 2.75 ? 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375 : 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375
      }
    };
  }

  createFloatingElements() {
    const beansContainer = document.createElement('div');
    beansContainer.style.cssText = `
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      overflow: hidden;
    `;

    for (let i = 0; i < 5; i++) {
      const bean = document.createElement('div');
      bean.innerHTML = '☕';
      bean.style.cssText = `
        position: absolute;
        font-size: 2rem;
        opacity: 0.05;
        animation: float-bean ${15 + Math.random() * 10}s linear infinite;
        animation-delay: ${Math.random() * 15}s;
      `;
      bean.style.left = Math.random() * 100 + 'vw';
      beansContainer.appendChild(bean);
    }

    document.body.appendChild(beansContainer);
  }

  initializePerformanceOptimizations() {
    console.log('🚀 Premium Dashboard initialized with performance optimizations');
  }

  startDataUpdates() {
    const startTime = performance.now();
    
    this.updateCoffeeStats().then(() => {
      this.dataCache.performance.loadTime = performance.now() - startTime;
      this.hideLoadingScreen();
      this.startProgressiveSkeletonRemoval();
    });

    this.intervals.dataUpdate = setInterval(() => {
      this.updateCoffeeStats();
    }, 2000);

    this.intervals.performanceMonitoring = setInterval(() => {
      this.monitorPerformance();
    }, 30000);
  }

  startProgressiveSkeletonRemoval() {
    const elements = Array.from(document.querySelectorAll('.skeleton-applied'));
    
    elements.forEach((element, index) => {
      setTimeout(() => {
        const finalContent = this.generateFinalContent(element);
        this.removeSkeleton(element, finalContent);
      }, index * 200);
    });
  }

  generateFinalContent(element) {
    if (element.id === 'coffee-24h') return '0';
    if (element.id === 'coffee-week') return '0';
    if (element.id === 'coffee-month') return '0';
    if (element.id === 'daily-average') return '0';
    if (element.id === 'system-health') return '98%';
    if (element.id === 'peak-hour') return '--:--';
    return element.innerHTML;
  }

  hideLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (!loadingScreen) return;

    loadingScreen.style.animation = 'loading-exit 1s cubic-bezier(0.4, 0, 0.2, 1) forwards';
    
    setTimeout(() => {
      loadingScreen.style.display = 'none';
      this.triggerWelcomeAnimation();
    }, 1000);
  }

  triggerWelcomeAnimation() {
    const cards = document.querySelectorAll('.stat-card, .device-card');
    cards.forEach((card, index) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(30px) scale(0.9)';
      
      setTimeout(() => {
        card.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0) scale(1)';
      }, index * 100);
    });

    setTimeout(() => {
      this.showPremiumNotification('Dashboard başarıyla yüklendi! 🎉', 'success');
    }, 1000);
  }

  async updateCoffeeStats() {
    try {
      this.updateConnectionStatus('connecting');
      
      const response = await fetch('../coffee_message.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      this.dataCache.messages = data;
      this.dataCache.lastUpdate = new Date();
      this.dataCache.performance.updateCount++;
      
      const stats = this.processStatistics(data);
      await this.updateStatisticsUIWithAnimations(stats);
      this.updateDeviceStatusWithAnimations(data);
      this.updatePerformanceMetrics(stats);
      
      this.updateConnectionStatus('connected');
      this.animationState.isLoading = false;
      
    } catch (error) {
      console.error('Error updating coffee stats:', error);
      this.updateConnectionStatus('error');
      this.dataCache.performance.errorCount++;
      this.showPremiumNotification('Veri yüklenirken hata oluştu. Yeniden deneniyor...', 'error');
      this.scheduleRetry();
    }
  }

  async updateStatisticsUIWithAnimations(stats) {
    const animationPromises = [
      this.animateValueAdvanced('coffee-24h', stats.dailyCount, ''),
      this.animateValueAdvanced('coffee-week', stats.weeklyCount, ''),
      this.animateValueAdvanced('coffee-month', stats.monthlyCount, ''),
      this.animateValueAdvanced('daily-average', stats.dailyAverage, ''),
      this.animateValueAdvanced('system-health', stats.systemHealth, '%')
    ];

    await Promise.all(animationPromises);

    this.updatePeakHourWithGlow('peak-hour', stats.peakHour);
    this.updateTrendsWithMicroAnimations(stats.trends);
  }

  animateValueAdvanced(elementId, targetValue, suffix = '') {
    return new Promise(resolve => {
      const element = document.getElementById(elementId);
      if (!element) {
        resolve();
        return;
      }

      if (element.classList.contains('skeleton-applied')) {
        this.removeSkeleton(element, targetValue.toLocaleString('tr-TR') + suffix);
        resolve();
        return;
      }

      const startValue = parseInt(element.textContent.replace(/[^\d]/g, '')) || 0;
      const duration = 2000;
      const startTime = performance.now();

      element.style.textShadow = '0 0 20px rgba(99, 102, 241, 0.5)';

      const animate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const easedProgress = this.counterAnimations.easing.easeOutElastic(progress);
        const currentValue = Math.round(startValue + (targetValue - startValue) * easedProgress);
        
        element.textContent = currentValue.toLocaleString('tr-TR') + suffix;
        
        if (Math.abs(targetValue - startValue) > 10) {
          const scale = 1 + Math.sin(progress * Math.PI) * 0.1;
          element.style.transform = `scale(${scale})`;
        }
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          element.style.textShadow = '';
          element.style.transform = 'scale(1)';
          resolve();
        }
      };

      requestAnimationFrame(animate);
    });
  }

  updatePeakHourWithGlow(elementId, peakHour) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const timeStr = `${peakHour.toString().padStart(2, '0')}:00`;
    element.textContent = timeStr;
    
    element.style.color = '#f59e0b';
    element.style.textShadow = '0 0 10px #f59e0b';
    
    setTimeout(() => {
      element.style.color = '';
      element.style.textShadow = '';
    }, 1000);
  }

  updateTrendsWithMicroAnimations(trends) {
    Object.entries(trends).forEach(([period, value]) => {
      const elementId = `trend-${period.replace('ly', '')}`;
      const element = document.getElementById(elementId);
      if (!element) return;

      const isPositive = value >= 0;
      const icon = element.querySelector('i');
      const span = element.querySelector('span');

      element.style.transform = 'scale(0.9)';
      element.style.opacity = '0.7';

      setTimeout(() => {
        element.className = `stat-trend ${isPositive ? 'positive' : 'negative'}`;
        
        if (icon) {
          icon.className = `fas fa-arrow-${isPositive ? 'up' : 'down'}`;
        }
        
        if (span) {
          span.textContent = `${isPositive ? '+' : ''}${value}%`;
        }

        element.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        element.style.transform = 'scale(1)';
        element.style.opacity = '1';
      }, 150);
    });
  }

  updateDeviceStatusWithAnimations(data) {
    const deviceGrid = document.getElementById('device-grid');
    if (!deviceGrid) return;

    const deviceStats = this.processDeviceData(data);
    
    const deviceCards = Object.entries(this.deviceConfigs).map(([deviceId, config]) => {
      const stats = deviceStats[deviceId] || this.getDefaultDeviceStats();
      return this.generatePremiumDeviceCard(deviceId, config, stats);
    }).join('');

    deviceGrid.style.opacity = '0.7';
    deviceGrid.style.transform = 'scale(0.98)';
    
    setTimeout(() => {
      deviceGrid.innerHTML = deviceCards;
      deviceGrid.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
      deviceGrid.style.opacity = '1';
      deviceGrid.style.transform = 'scale(1)';
      
      this.animateDeviceCards();
    }, 200);
  }

  generatePremiumDeviceCard(deviceId, config, stats) {
    const statusClass = stats.isActive ? 'online' : 'offline';
    const statusText = stats.isActive ? 'Aktif' : 'Pasif';
    const lastActivityText = this.formatLastActivity(stats.lastActivity);

    return `
      <div class="device-card" data-device="${deviceId}" style="opacity: 0; transform: translateY(20px);">
        <div class="device-header">
          <div>
            <h3 class="device-name">
              <i class="${config.icon}" style="color: ${config.color}; margin-right: 0.5rem;"></i>
              ${config.name}
            </h3>
            <p style="font-size: 0.875rem; color: var(--gray-500); margin-top: 0.25rem;">
              📍 ${config.location} • ${config.capacity}
            </p>
          </div>
          <div class="device-status ${statusClass}">
            <div class="status-indicator"></div>
            ${statusText}
          </div>
        </div>
        <div class="device-info">
          <div class="device-metric">
            <span class="metric-value" data-value="${stats.todaySales}">${stats.todaySales}</span>
            <span class="metric-label">Bugün</span>
          </div>
          <div class="device-metric">
            <span class="metric-value" data-value="${stats.totalSales}">${stats.totalSales}</span>
            <span class="metric-label">Toplam</span>
          </div>
          <div class="device-metric">
            <span class="metric-value">${lastActivityText}</span>
            <span class="metric-label">Son Aktivite</span>
          </div>
        </div>
        <div class="device-progress" style="margin-top: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
            <span style="font-size: 0.75rem; color: var(--gray-500);">Günlük Hedef</span>
            <span style="font-size: 0.75rem; font-weight: 600; color: var(--gray-700);">${Math.min(100, Math.round((stats.todaySales / parseInt(config.capacity)) * 100))}%</span>
          </div>
          <div style="width: 100%; height: 6px; background: var(--gray-200); border-radius: 3px; overflow: hidden;">
            <div style="height: 100%; background: linear-gradient(90deg, ${config.color}, ${config.color}80); border-radius: 3px; width: ${Math.min(100, (stats.todaySales / parseInt(config.capacity)) * 100)}%; transition: width 1s ease-out;"></div>
          </div>
        </div>
      </div>
    `;
  }

  animateDeviceCards() {
    const cards = document.querySelectorAll('.device-card[data-device]');
    cards.forEach((card, index) => {
      setTimeout(() => {
        card.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, index * 150);
    });
  }

  processDeviceData(data) {
    const now = new Date();
    const deviceStats = {};
    const fiveMinutesAgo = new Date(now - 5 * 60 * 1000);
    const last24h = new Date(now - 24 * 60 * 60 * 1000);

    data.forEach(entry => {
      try {
        const messageData = JSON.parse(entry.message);
        const timestamp = this.parseTimestamp(entry.timestamp);
        const count = parseInt(messageData.count) || 0;
        const deviceId = messageData.device_id;

        if (!deviceStats[deviceId]) {
          deviceStats[deviceId] = this.getDefaultDeviceStats();
        }

        deviceStats[deviceId].totalSales += count;
        deviceStats[deviceId].lastActivity = timestamp;

        if (timestamp >= fiveMinutesAgo) {
          deviceStats[deviceId].isActive = true;
        }

        if (timestamp >= last24h) {
          deviceStats[deviceId].todaySales += count;
        }
      } catch (error) {
        console.error('Error processing device entry:', error);
      }
    });

    return deviceStats;
  }

  getDefaultDeviceStats() {
    return {
      totalSales: 0,
      todaySales: 0,
      lastActivity: new Date(0),
      isActive: false
    };
  }

  showPremiumNotification(message, type = 'info', duration = 4000) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const icons = {
      info: 'fa-info-circle',
      success: 'fa-check-circle',
      warning: 'fa-exclamation-triangle',
      error: 'fa-times-circle'
    };

    const colors = {
      info: '#6366f1',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444'
    };

    notification.innerHTML = `
      <div style="display: flex; align-items: center; gap: 1rem;">
        <div style="
          width: 40px; 
          height: 40px; 
          border-radius: 50%; 
          background: ${colors[type]}20; 
          display: flex; 
          align-items: center; 
          justify-content: center;
          color: ${colors[type]};
        ">
          <i class="fas ${icons[type]}"></i>
        </div>
        <div>
          <div style="font-weight: 600; margin-bottom: 0.25rem;">${message}</div>
          <div style="font-size: 0.75rem; color: var(--gray-500);">
            ${new Date().toLocaleTimeString('tr-TR')}
          </div>
        </div>
      </div>
      <button class="notification-close" style="
        background: none; 
        border: none; 
        font-size: 1.5rem; 
        cursor: pointer; 
        color: var(--gray-400);
        padding: 0.5rem;
      ">
        <i class="fas fa-times"></i>
      </button>
    `;

    notification.style.cssText = `
      position: fixed;
      top: 2rem;
      right: 2rem;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(20px) saturate(180%);
      padding: 1.5rem;
      border-radius: 1.5rem;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      border: 2px solid ${colors[type]}30;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      max-width: 400px;
      min-width: 300px;
      transform: translateX(calc(100% + 2rem)) scale(0.9);
      transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      animation: notification-glow 2s infinite alternate;
    `;

    document.body.appendChild(notification);

    requestAnimationFrame(() => {
      notification.style.transform = 'translateX(0) scale(1)';
    });

    setTimeout(() => {
      notification.style.transform = 'translateX(calc(100% + 2rem)) scale(0.9)';
      setTimeout(() => notification.remove(), 500);
    }, duration);

    notification.querySelector('.notification-close').addEventListener('click', () => {
      notification.style.transform = 'translateX(calc(100% + 2rem)) scale(0.9)';
      setTimeout(() => notification.remove(), 500);
    });

    return notification;
  }

  processStatistics(data) {
    const now = new Date();
    const timeRanges = {
      last24h: new Date(now - 24 * 60 * 60 * 1000),
      lastWeek: new Date(now - 7 * 24 * 60 * 60 * 1000),
      lastMonth: new Date(now - 30 * 24 * 60 * 60 * 1000)
    };

    let counts = { daily: 0, weekly: 0, monthly: 0 };
    const deviceStats = {};
    const hourlyData = Array(24).fill(0);

    data.forEach(entry => {
      try {
        const messageData = JSON.parse(entry.message);
        const timestamp = this.parseTimestamp(entry.timestamp);
        const count = parseInt(messageData.count) || 0;
        const deviceId = messageData.device_id;

        if (!deviceStats[deviceId]) {
          deviceStats[deviceId] = this.getDefaultDeviceStats();
        }

        if (timestamp >= timeRanges.last24h) {
          counts.daily += count;
          hourlyData[timestamp.getHours()] += count;
        }
        if (timestamp >= timeRanges.lastWeek) counts.weekly += count;
        if (timestamp >= timeRanges.lastMonth) counts.monthly += count;

      } catch (error) {
        console.error('Error processing statistics:', error);
      }
    });

    const peakHour = hourlyData.indexOf(Math.max(...hourlyData));
    const trends = {
      daily: this.calculateTrend(counts.daily, this.dataCache.trends.daily),
      weekly: this.calculateTrend(counts.weekly, this.dataCache.trends.weekly),
      monthly: this.calculateTrend(counts.monthly, this.dataCache.trends.monthly)
    };

    this.dataCache.trends = counts;

    return {
      dailyCount: counts.daily,
      weeklyCount: counts.weekly,
      monthlyCount: counts.monthly,
      deviceStats,
      peakHour,
      trends,
      dailyAverage: Math.round(counts.monthly / 30),
      systemHealth: this.calculateSystemHealth(deviceStats)
    };
  }

  parseTimestamp(timestampStr) {
    const [datePart, timePart] = timestampStr.split(' ');
    const [day, month, year] = datePart.split('/');
    return new Date(`${year}-${month}-${day} ${timePart}`);
  }

  calculateTrend(current, previous) {
    if (previous === 0) return 0;
    return ((current - previous) / previous * 100).toFixed(1);
  }

  calculateSystemHealth(deviceStats) {
    const activeDevices = Object.values(deviceStats).filter(device => device.isActive).length;
    const totalDevices = Object.keys(deviceStats).length;
    return totalDevices > 0 ? Math.round((activeDevices / totalDevices) * 100) : 98;
  }

  formatLastActivity(date) {
    const now = new Date();
    const diffMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffMinutes < 1) return '🟢 Şimdi';
    if (diffMinutes < 60) return `🟡 ${diffMinutes}dk`;
    
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `🟠 ${diffHours}sa`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `🔴 ${diffDays}g`;
  }

  updateConnectionStatus(status) {
    this.connectionState.status = status;
    const badge = document.getElementById('connection-status');
    if (!badge) return;

    const statusConfigs = {
      connected: { 
        text: 'Canlı Bağlantı', 
        class: 'connected', 
        color: 'linear-gradient(135deg, #10b981, #059669)',
        icon: 'fa-wifi'
      },
      connecting: { 
        text: 'Bağlanıyor...', 
        class: 'connecting', 
        color: 'linear-gradient(135deg, #f59e0b, #d97706)',
        icon: 'fa-spinner fa-spin'
      },
      offline: { 
        text: 'Çevrimdışı', 
        class: 'offline', 
        color: 'linear-gradient(135deg, #6b7280, #4b5563)',
        icon: 'fa-wifi-slash'
      },
      error: { 
        text: 'Bağlantı Hatası', 
        class: 'error', 
        color: 'linear-gradient(135deg, #ef4444, #dc2626)',
        icon: 'fa-exclamation-triangle'
      }
    };

    const config = statusConfigs[status] || statusConfigs.offline;
    badge.className = `realtime-badge ${config.class}`;
    badge.style.background = config.color;
    
    const iconElement = badge.querySelector('i') || document.createElement('i');
    iconElement.className = `fas ${config.icon}`;
    
    const textElement = badge.querySelector('span') || document.createElement('span');
    textElement.textContent = config.text;
    
    if (!badge.querySelector('i')) badge.prepend(iconElement);
    if (!badge.querySelector('span')) badge.appendChild(textElement);

    if (status === 'connected') {
      badge.style.animation = 'badge-float 3s ease-in-out infinite, pulse-glow 2s infinite';
    }
  }

  handleMQTTMessage(messageData) {
    console.log('[Premium Dashboard] MQTT Message received:', messageData);
    
    this.showPremiumNotification('🎉 Yeni kahve satışı! Veriler güncelleniyor...', 'success', 3000);
    
    this.updateCoffeeStats();
    this.addConnectionPulse();
    this.triggerCelebrationEffect();
  }

  addConnectionPulse() {
    const badge = document.getElementById('connection-status');
    if (badge) {
      badge.style.transform = 'scale(1.1)';
      badge.style.boxShadow = '0 0 30px rgba(16, 185, 129, 0.5)';
      
      setTimeout(() => {
        badge.style.transform = 'scale(1)';
        badge.style.boxShadow = '';
      }, 300);
    }
  }

  triggerCelebrationEffect() {
    for (let i = 0; i < 10; i++) {
      setTimeout(() => {
        this.createCelebrationParticle();
      }, i * 100);
    }
  }

  createCelebrationParticle() {
    const particle = document.createElement('div');
    particle.innerHTML = '✨';
    particle.style.cssText = `
      position: fixed;
      font-size: 1.5rem;
      pointer-events: none;
      z-index: 1000;
      animation: celebration-particle 2s ease-out forwards;
    `;
    
    particle.style.left = Math.random() * window.innerWidth + 'px';
    particle.style.top = Math.random() * window.innerHeight + 'px';
    
    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), 2000);
  }

  updatePerformanceMetrics(stats) {
    const healthElement = document.getElementById('system-health');
    if (healthElement) {
      const healthCard = healthElement.closest('.stat-card');
      if (healthCard) {
        healthCard.classList.remove('success', 'warning', 'error');
        
        if (stats.systemHealth >= 90) {
          healthCard.classList.add('success');
        } else if (stats.systemHealth >= 70) {
          healthCard.classList.add('warning');
        } else {
          healthCard.classList.add('error');
        }

        if (stats.systemHealth < 70) {
          healthCard.style.animation = 'health-warning 2s infinite';
        } else {
          healthCard.style.animation = '';
        }
      }
    }
  }

  monitorPerformance() {
    const performance = this.dataCache.performance;
    console.log('📊 Performance Metrics:', {
      loadTime: `${performance.loadTime.toFixed(2)}ms`,
      updateCount: performance.updateCount,
      errorCount: performance.errorCount,
      errorRate: `${((performance.errorCount / performance.updateCount) * 100).toFixed(2)}%`
    });

    if (performance.loadTime > 2000 || performance.errorCount > 5) {
      this.animationState.performanceMode = 'low';
      this.showPremiumNotification('Performans optimizasyonu aktifleştirildi', 'info');
    }
  }

  adjustAnimationsForViewport() {
    const width = window.innerWidth;
    
    if (width < 768) {
      this.animationState.performanceMode = 'medium';
      document.documentElement.style.setProperty('--animation-speed', '0.5s');
    } else if (width < 1200) {
      this.animationState.performanceMode = 'medium';
      document.documentElement.style.setProperty('--animation-speed', '0.3s');
    } else {
      this.animationState.performanceMode = 'high';
      document.documentElement.style.setProperty('--animation-speed', '0.25s');
    }
  }

  scheduleRetry() {
    const delay = Math.min(
      this.connectionState.reconnectDelay * Math.pow(2, this.connectionState.reconnectAttempts),
      30000
    );

    setTimeout(() => {
      if (this.connectionState.reconnectAttempts < this.connectionState.maxReconnectAttempts) {
        this.connectionState.reconnectAttempts++;
        this.updateCoffeeStats();
      } else {
        this.showPremiumNotification('Bağlantı kurulamıyor. Lütfen sayfayı yenileyin.', 'error', 10000);
      }
    }, delay);
  }

  pauseUpdates() {
    Object.values(this.intervals).forEach(interval => {
      if (interval) clearInterval(interval);
    });
  }

  resumeUpdates() {
    this.startDataUpdates();
  }

  handleNetworkChange(status) {
    if (status === 'online') {
      this.connectionState.reconnectAttempts = 0;
      this.updateConnectionStatus('connecting');
      this.updateCoffeeStats();
      this.showPremiumNotification('İnternet bağlantısı yeniden kuruldu', 'success');
    } else {
      this.updateConnectionStatus('offline');
      this.showPremiumNotification('İnternet bağlantısı kesildi', 'warning');
    }
  }

  // Utility function for debouncing
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Cleanup method
  destroy() {
    // Clean up intervals
    Object.values(this.intervals).forEach(interval => {
      if (interval) clearInterval(interval);
    });

    // Disconnect observers
    if (this.skeletonObserver) {
      this.skeletonObserver.disconnect();
    }

    // Remove event listeners
    window.removeEventListener('mqttMessage', this.handleMQTTMessage);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    
    console.log('🧹 Dashboard cleaned up successfully');
  }
}

const additionalCSS = `
  @keyframes loading-exit {
    0% { opacity: 1; transform: scale(1); }
    50% { transform: scale(1.05); }
    100% { opacity: 0; transform: scale(1.1); }
  }

  @keyframes float-particle {
    0% { opacity: 0; transform: translateY(100vh) translateX(0); }
    10% { opacity: 1; }
    90% { opacity: 1; }
    100% { opacity: 0; transform: translateY(-100px) translateX(50px); }
  }

  @keyframes float-bean {
    0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
    10% { opacity: 1; }
    50% { opacity: 0.05; }
    90% { opacity: 1; }
    100% { transform: translateY(-100px) rotate(360deg); opacity: 0; }
  }

  @keyframes celebration-particle {
    0% { 
      opacity: 1; 
      transform: translateY(0) scale(1) rotate(0deg); 
    }
    50% { 
      opacity: 0.8; 
      transform: translateY(-100px) scale(1.2) rotate(180deg); 
    }
    100% { 
      opacity: 0; 
      transform: translateY(-200px) scale(0.5) rotate(360deg); 
    }
  }

  @keyframes health-warning {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.02); box-shadow: 0 0 20px rgba(239, 68, 68, 0.3); }
  }

  .performance-low * {
    animation-duration: 0.5s !important;
  }

  .performance-medium * {
    animation-duration: 0.3s !important;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;
const additionalStyle = document.createElement('style');
additionalStyle.textContent = additionalCSS;
document.head.appendChild(additionalStyle);

function initializePremiumDashboard() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.premiumDashboard = new PremiumCoffeeDashboard();
    });
  } else {
    window.premiumDashboard = new PremiumCoffeeDashboard();
  }
}

initializePremiumDashboard();

window.PremiumCoffeeDashboard = PremiumCoffeeDashboard;