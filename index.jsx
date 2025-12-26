import React, { useState, useEffect, useRef } from 'react';
import { Camera, Play, Pause, Settings, ChevronLeft, Grid, Image as ImageIcon, Download } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function InstagramRecap() {
  console.log('InstagramRecap component rendering, step:', 'home');
  
  const [step, setStep] = useState('home');
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState([]);
  const [selectedPosts, setSelectedPosts] = useState(new Set());
  const [selectedYear, setSelectedYear] = useState(2024);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBatch, setCurrentBatch] = useState(0);
  const [speed, setSpeed] = useState(2);
  const [gridSize, setGridSize] = useState(3); // 3x3 grid
  const [showSettings, setShowSettings] = useState(false);
  const [accessToken, setAccessToken] = useState(localStorage.getItem('instagram_token') || null);
  const [useRealInstagram, setUseRealInstagram] = useState(false);
  const intervalRef = useRef(null);

  // Listen for token from OAuth popup
  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data.type === 'INSTAGRAM_TOKEN') {
        setAccessToken(event.data.token);
        localStorage.setItem('instagram_token', event.data.token);
        setUseRealInstagram(true);
        // Auto-fetch posts after getting token
        fetchInstagramPosts(event.data.token);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const connectInstagram = async () => {
    setLoading(true);
    
    try {
      // Check if server is available
      const healthCheck = await fetch(`${API_BASE_URL}/api/health`);
      const health = await healthCheck.json();
      
      if (!health.instagramConfigured) {
        // Fallback to mock data if Instagram not configured
        alert('Instagram API not configured. Using demo data. Please set up .env file for real Instagram connection.');
        const mockPosts = generateMockPosts(selectedYear);
        setPosts(mockPosts);
        setLoading(false);
        setStep('select');
        setSelectedPosts(new Set(mockPosts.map(p => p.id)));
        return;
      }

      // If we have a token, fetch posts directly
      if (accessToken) {
        await fetchInstagramPosts(accessToken);
        return;
      }

      // Otherwise, start OAuth flow
      const authUrlResponse = await fetch(`${API_BASE_URL}/api/instagram/auth-url`);
      const { authUrl } = await authUrlResponse.json();
      
      // Open OAuth popup
      const popup = window.open(
        authUrl,
        'Instagram Auth',
        'width=600,height=700,scrollbars=yes,resizable=yes'
      );

      // Check if popup was blocked
      if (!popup) {
        alert('Popup blocked. Please allow popups and try again.');
        setLoading(false);
        return;
      }

      // Poll for popup to close (user completed auth)
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          setLoading(false);
        }
      }, 1000);

    } catch (error) {
      console.error('Error connecting to Instagram:', error);
      alert('Failed to connect to Instagram. Using demo data instead.');
      const mockPosts = generateMockPosts(selectedYear);
      setPosts(mockPosts);
      setLoading(false);
      setStep('select');
      setSelectedPosts(new Set(mockPosts.map(p => p.id)));
    }
  };

  const fetchInstagramPosts = async (token = accessToken) => {
    if (!token) return;

    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/instagram/media?accessToken=${token}&year=${selectedYear}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch media');
      }

      const data = await response.json();
      
      // Transform Instagram media to our post format
      const transformedPosts = data.media.map((media, index) => {
        const date = new Date(media.timestamp);
        const day = date.getDate();
        const month = date.getMonth() + 1;
        const year = date.getFullYear();
        
        return {
          id: media.id,
          timestamp: media.timestamp,
          mediaUrl: media.media_url || media.thumbnail_url,
          mediaType: media.media_type,
          caption: media.caption || '',
          dateText: `${day}/${month}/${year}`,
          number: index + 1
        };
      });

      setPosts(transformedPosts);
      setLoading(false);
      setStep('select');
      setSelectedPosts(new Set(transformedPosts.map(p => p.id)));
      setUseRealInstagram(true);
    } catch (error) {
      console.error('Error fetching Instagram posts:', error);
      alert('Failed to fetch Instagram posts. Using demo data instead.');
      const mockPosts = generateMockPosts(selectedYear);
      setPosts(mockPosts);
      setLoading(false);
      setStep('select');
      setSelectedPosts(new Set(mockPosts.map(p => p.id)));
    }
  };

  const generateMockPosts = (year) => {
    const posts = [];
    const numPosts = Math.floor(Math.random() * 60) + 40;
    
    // สร้าง gradient สีสวยๆ สำหรับรูปภาพ
    const gradients = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
      'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
      'linear-gradient(135deg, #ff6e7f 0%, #bfe9ff 100%)',
      'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',
      'linear-gradient(135deg, #f77062 0%, #fe5196 100%)',
    ];
    
    const emojis = ['🌸', '✨', '🎉', '🌈', '💕', '🌟', '🎨', '🌺', '🦋', '🌙', '☀️', '🍃'];
    
    for (let i = 0; i < numPosts; i++) {
      const month = Math.floor(Math.random() * 12);
      const day = Math.floor(Math.random() * 28) + 1;
      const timestamp = new Date(year, month, day);
      
      posts.push({
        id: `post_${i}`,
        timestamp: timestamp.toISOString(),
        gradient: gradients[Math.floor(Math.random() * gradients.length)],
        emoji: emojis[Math.floor(Math.random() * emojis.length)],
        dateText: `${day}/${month + 1}/${year}`,
        number: i + 1
      });
    }
    
    return posts.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  };

  const togglePostSelection = (postId) => {
    const newSelected = new Set(selectedPosts);
    if (newSelected.has(postId)) {
      newSelected.delete(postId);
    } else {
      newSelected.add(postId);
    }
    setSelectedPosts(newSelected);
  };

  const startRecap = () => {
    const selected = posts.filter(p => selectedPosts.has(p.id));
    if (selected.length === 0) return;
    
    setPosts(selected);
    setStep('widget');
    setCurrentBatch(0);
    setIsPlaying(true);
  };

  // Auto-advance through batches
  useEffect(() => {
    if (isPlaying && step === 'widget') {
      const totalBatches = Math.ceil(posts.length / (gridSize * gridSize));
      
      intervalRef.current = setInterval(() => {
        setCurrentBatch(prev => {
          if (prev >= totalBatches - 1) {
            // Loop back to start
            return 0;
          }
          return prev + 1;
        });
      }, speed * 1000);
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, speed, posts.length, gridSize, step]);

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const getCurrentBatchPosts = () => {
    const photosPerBatch = gridSize * gridSize;
    const start = currentBatch * photosPerBatch;
    const end = start + photosPerBatch;
    return posts.slice(start, end);
  };

  const totalBatches = Math.ceil(posts.length / (gridSize * gridSize));

  if (step === 'home') {
    console.log('Rendering home screen');
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-pink-50 to-purple-50 p-8" style={{ minHeight: '100vh' }}>
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Grid className="w-12 h-12 text-pink-600" />
              <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                Instagram Locket Recap
              </h1>
            </div>
            <p className="text-gray-600 text-lg">
              แสดงรูป Instagram แบบ Widget สไตล์ Locket
            </p>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-8">
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                เลือกปีที่ต้องการดู
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
              >
                {[2024, 2023, 2022, 2021, 2020].map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            <button
              onClick={connectInstagram}
              disabled={loading}
              className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-xl font-semibold text-lg hover:from-pink-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  กำลังโหลดรูปภาพ...
                </>
              ) : (
                <>
                  <Camera className="w-5 h-5" />
                  เชื่อมต่อ Instagram
                </>
              )}
            </button>

            <p className="text-xs text-gray-500 mt-4 text-center">
              * รูปภาพจะแสดงแบบ grid เหมือน Locket widget
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'select') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-pink-50 to-purple-50 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => setStep('home')}
              className="text-gray-600 hover:text-gray-800 flex items-center gap-2 mb-4"
            >
              <ChevronLeft className="w-5 h-5" />
              กลับ
            </button>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">เลือกรูปสำหรับ Widget</h2>
            <p className="text-gray-600">เลือกรูปที่คุณต้องการให้แสดงใน Widget ปี {selectedYear}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <ImageIcon className="w-6 h-6 text-pink-600" />
                <span className="text-lg font-semibold">
                  เลือกแล้ว {selectedPosts.size} รูป
                </span>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedPosts(new Set(posts.map(p => p.id)))}
                  className="px-4 py-2 text-pink-600 border-2 border-pink-600 rounded-lg hover:bg-pink-50 font-medium"
                >
                  เลือกทั้งหมด
                </button>
                <button
                  onClick={() => setSelectedPosts(new Set())}
                  className="px-4 py-2 text-gray-600 border-2 border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
                >
                  ยกเลิกทั้งหมด
                </button>
                <button
                  onClick={startRecap}
                  disabled={selectedPosts.size === 0}
                  className="px-6 py-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-lg font-medium hover:from-pink-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Play className="w-5 h-5" />
                  เริ่ม Widget
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {posts.map(post => (
              <button
                key={post.id}
                onClick={() => togglePostSelection(post.id)}
                className={`relative aspect-square rounded-2xl overflow-hidden transition-all ${
                  selectedPosts.has(post.id)
                    ? 'ring-4 ring-pink-500 ring-offset-2 scale-95'
                    : 'opacity-60 hover:opacity-100 hover:scale-105'
                }`}
              >
                {post.mediaUrl ? (
                  <img
                    src={post.mediaUrl}
                    alt={post.caption || 'Instagram post'}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-6xl"
                    style={{ background: post.gradient }}
                  >
                    {post.emoji}
                  </div>
                )}
                
                {selectedPosts.has(post.id) && (
                  <div className="absolute inset-0 bg-pink-500/20 flex items-center justify-center">
                    <div className="bg-white rounded-full p-2">
                      <Camera className="w-6 h-6 text-pink-600" />
                    </div>
                  </div>
                )}

                <div className="absolute bottom-1 right-1 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
                  {post.dateText}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (step === 'widget') {
    const batchPosts = getCurrentBatchPosts();

    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center p-4">
        {/* Widget Container */}
        <div className="relative max-w-2xl w-full">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <div className="text-white">
              <h2 className="text-3xl font-bold mb-1">Recap {selectedYear}</h2>
              <p className="text-white/70">
                {currentBatch + 1} / {totalBatches} · {posts.length} รูป
              </p>
            </div>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all"
            >
              <Settings className="w-6 h-6 text-white" />
            </button>
          </div>

          {/* Settings Panel */}
          {showSettings && (
            <div className="mb-6 bg-white/10 backdrop-blur-lg rounded-2xl p-6">
              <div className="space-y-4">
                <div>
                  <label className="text-white text-sm mb-2 block">ความเร็ว</label>
                  <div className="flex gap-2">
                    {[0.5, 1, 2, 3, 5].map(s => (
                      <button
                        key={s}
                        onClick={() => setSpeed(s)}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${
                          speed === s
                            ? 'bg-white text-purple-600'
                            : 'bg-white/20 text-white hover:bg-white/30'
                        }`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="text-white text-sm mb-2 block">ขนาด Grid</label>
                  <div className="flex gap-2">
                    {[2, 3, 4].map(size => (
                      <button
                        key={size}
                        onClick={() => {
                          setGridSize(size);
                          setCurrentBatch(0);
                        }}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${
                          gridSize === size
                            ? 'bg-white text-purple-600'
                            : 'bg-white/20 text-white hover:bg-white/30'
                        }`}
                      >
                        {size}x{size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Photo Grid - Locket Style */}
          <div 
            className="bg-white rounded-3xl p-4 shadow-2xl mb-6"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
              gap: '12px'
            }}
          >
            {batchPosts.map((post, index) => (
              <div
                key={post.id}
                className="aspect-square rounded-2xl overflow-hidden shadow-lg animate-fade-in relative"
                style={{ 
                  background: post.gradient || 'transparent',
                  animationDelay: `${index * 0.1}s`
                }}
              >
                {post.mediaUrl ? (
                  <img
                    src={post.mediaUrl}
                    alt={post.caption || 'Instagram post'}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-7xl">
                    {post.emoji}
                  </div>
                )}
                
                {/* Date overlay */}
                <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
                  {post.dateText}
                </div>
              </div>
            ))}
            
            {/* Fill empty slots */}
            {Array.from({ length: (gridSize * gridSize) - batchPosts.length }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="aspect-square rounded-2xl bg-gray-100"
              />
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => setCurrentBatch(Math.max(0, currentBatch - 1))}
              disabled={currentBatch === 0}
              className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-full hover:bg-white/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← ก่อนหน้า
            </button>

            <button
              onClick={togglePlayPause}
              className="p-4 bg-white text-purple-600 rounded-full hover:bg-white/90 transition-all"
            >
              {isPlaying ? (
                <Pause className="w-8 h-8" />
              ) : (
                <Play className="w-8 h-8" />
              )}
            </button>

            <button
              onClick={() => setCurrentBatch(Math.min(totalBatches - 1, currentBatch + 1))}
              disabled={currentBatch === totalBatches - 1}
              className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-full hover:bg-white/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ถัดไป →
            </button>

            <button
              onClick={() => {
                setStep('home');
                setIsPlaying(false);
                setCurrentBatch(0);
              }}
              className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-full hover:bg-white/30 transition-all ml-4"
            >
              ออก
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}