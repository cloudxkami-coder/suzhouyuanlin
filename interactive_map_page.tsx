import React, { useState, useEffect } from 'react';
import { X, MapPin, Plus, Edit2, Trash2, Save, Upload, ChevronRight } from 'lucide-react';

const SuzhouMap = () => {
  const [landmarks, setLandmarks] = useState([]);
  const [selectedLandmark, setSelectedLandmark] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [addStep, setAddStep] = useState(0);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    image: '',
    thumbnail: ''
  });
  const [mapBackground, setMapBackground] = useState('');
  const [showBackgroundEditor, setShowBackgroundEditor] = useState(false);
  const [tempMarkerPosition, setTempMarkerPosition] = useState(null);
  const [draggingLandmark, setDraggingLandmark] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 });
  const [showPublishDialog, setShowPublishDialog] = useState(false);

  useEffect(() => {
    loadLandmarks();
    loadMapBackground();
  }, []);

  const loadLandmarks = async () => {
    try {
      const result = await window.storage.get('suzhou-landmarks');
      if (result && result.value) {
        setLandmarks(JSON.parse(result.value));
      } else {
        const defaultLandmarks = [
          {
            id: 1,
            name: '拙政园',
            position: { top: '45%', left: '55%' },
            thumbnail: 'https://images.unsplash.com/photo-1598941557601-c6d5a3e17c1e?w=100&h=100&fit=crop',
            image: 'https://images.unsplash.com/photo-1598941557601-c6d5a3e17c1e?w=800&h=600&fit=crop',
            description: '拙政园是苏州四大名园之一，也是苏州园林中面积最大的古典山水园林。'
          },
          {
            id: 2,
            name: '虎丘',
            position: { top: '35%', left: '40%' },
            thumbnail: 'https://images.unsplash.com/photo-1548919973-5cef591cdbc9?w=100&h=100&fit=crop',
            image: 'https://images.unsplash.com/photo-1548919973-5cef591cdbc9?w=800&h=600&fit=crop',
            description: '虎丘素有"吴中第一名胜"之称，虎丘塔是苏州的标志性建筑。'
          }
        ];
        setLandmarks(defaultLandmarks);
        await window.storage.set('suzhou-landmarks', JSON.stringify(defaultLandmarks));
      }
    } catch (error) {
      console.log('加载数据失败');
    }
  };

  const saveLandmarks = async (newLandmarks) => {
    try {
      await window.storage.set('suzhou-landmarks', JSON.stringify(newLandmarks));
      setLandmarks(newLandmarks);
    } catch (error) {
      alert('保存失败，请重试');
    }
  };

  const loadMapBackground = async () => {
    try {
      const result = await window.storage.get('suzhou-map-background');
      if (result && result.value) {
        setMapBackground(result.value);
      }
    } catch (error) {
      console.log('加载背景失败');
    }
  };

  const saveMapBackground = async (bgImage) => {
    try {
      await window.storage.set('suzhou-map-background', bgImage);
      setMapBackground(bgImage);
      setShowBackgroundEditor(false);
      alert('背景保存成功！');
    } catch (error) {
      alert('保存背景失败，请重试');
    }
  };

  const handleBackgroundUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        saveMapBackground(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const deleteBackground = async () => {
    if (confirm('确定要删除背景图片吗？')) {
      try {
        await window.storage.delete('suzhou-map-background');
        setMapBackground('');
        setShowBackgroundEditor(false);
        alert('背景已删除');
      } catch (error) {
        console.error('删除背景失败');
      }
    }
  };

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageData = reader.result;
        if (type === 'image') {
          setEditForm(prev => ({
            ...prev,
            image: imageData,
            thumbnail: imageData
          }));
        } else {
          setEditForm(prev => ({
            ...prev,
            [type]: imageData
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const startAddingLandmark = () => {
    setAddStep(1);
    setTempMarkerPosition(null);
    setEditForm({
      name: '',
      description: '',
      image: '',
      thumbnail: ''
    });
  };

  const handleMapClick = (e) => {
    if (addStep !== 1) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setTempMarkerPosition({ top: `${y}%`, left: `${x}%` });
    setAddStep(2);
  };

  const cancelTempMarker = (e) => {
    e.stopPropagation();
    setTempMarkerPosition(null);
    setAddStep(1);
  };

  const confirmAddLandmark = () => {
    if (!tempMarkerPosition) {
      alert('请先在地图上点击选择地标位置！');
      return;
    }

    if (!editForm.name.trim()) {
      alert('请输入地标名称！');
      return;
    }

    const newLandmark = {
      id: Date.now(),
      name: editForm.name,
      position: tempMarkerPosition,
      thumbnail: editForm.thumbnail || editForm.image || 'https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=100&h=100&fit=crop',
      image: editForm.image || 'https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=800&h=600&fit=crop',
      description: editForm.description || '暂无描述'
    };

    const newLandmarks = [...landmarks, newLandmark];
    saveLandmarks(newLandmarks);
    
    setAddStep(0);
    setTempMarkerPosition(null);
    setEditForm({
      name: '',
      description: '',
      image: '',
      thumbnail: ''
    });
    alert('地标添加成功！');
  };

  const cancelAdding = () => {
    setAddStep(0);
    setTempMarkerPosition(null);
    setEditForm({
      name: '',
      description: '',
      image: '',
      thumbnail: ''
    });
  };

  const startEditing = (landmark) => {
    setIsEditing(true);
    setEditForm({
      name: landmark.name,
      description: landmark.description,
      image: landmark.image,
      thumbnail: landmark.thumbnail
    });
  };

  const saveEdit = () => {
    const updatedLandmarks = landmarks.map(l =>
      l.id === selectedLandmark.id
        ? { 
            ...l, 
            ...editForm,
            thumbnail: editForm.thumbnail || editForm.image
          }
        : l
    );
    saveLandmarks(updatedLandmarks);
    setSelectedLandmark({ ...selectedLandmark, ...editForm, thumbnail: editForm.thumbnail || editForm.image });
    setIsEditing(false);
  };

  const deleteLandmark = (id) => {
    if (confirm('确定要删除这个地标吗？')) {
      const newLandmarks = landmarks.filter(l => l.id !== id);
      saveLandmarks(newLandmarks);
      setSelectedLandmark(null);
    }
  };

  // 发布到公开访问
  const publishMap = async () => {
    try {
      // 方案1: 尝试使用 shared 存储
      try {
        await window.storage.set('suzhou-landmarks-published', JSON.stringify(landmarks), true);
        if (mapBackground) {
          await window.storage.set('suzhou-map-background-published', mapBackground, true);
        }
        alert('✅ 发布成功！访客现在可以查看您的地图了。');
        setShowPublishDialog(false);
        return;
      } catch (sharedError) {
        console.log('Shared 存储失败，尝试备用方案...');
      }
      
      // 方案2: 使用普通存储（备用）
      await window.storage.set('suzhou-landmarks-public', JSON.stringify(landmarks));
      if (mapBackground) {
        await window.storage.set('suzhou-map-background-public', mapBackground);
      }
      
      alert('✅ 发布成功！访客现在可以查看您的地图了。\n\n注意：访客需要使用相同的浏览器才能查看。');
      setShowPublishDialog(false);
    } catch (error) {
      console.error('发布失败:', error);
      alert('❌ 发布失败：' + error.message + '\n\n建议：请确保网络连接正常，然后重试。');
    }
  };

  // 开始拖动地标
  const handleMouseDown = (e, landmark) => {
    if (addStep > 0) return; // 添加模式下不允许拖动
    
    e.stopPropagation();
    const mapRect = e.currentTarget.closest('[data-map-container]').getBoundingClientRect();
    const landmarkElement = e.currentTarget;
    const landmarkRect = landmarkElement.getBoundingClientRect();
    
    // 计算鼠标相对于地标中心的偏移
    const offsetX = e.clientX - landmarkRect.left - landmarkRect.width / 2;
    const offsetY = e.clientY - landmarkRect.top - landmarkRect.height / 2;
    
    setDraggingLandmark(landmark.id);
    setDragOffset({ x: offsetX, y: offsetY });
    setIsDragging(false); // 初始为未拖动状态
    setDragStartPos({ x: e.clientX, y: e.clientY }); // 记录起始位置
  };

  const handleMouseMove = (e) => {
    if (!draggingLandmark) return;
    
    // 计算移动距离，如果超过5像素才认为是拖动
    const moveDistance = Math.sqrt(
      Math.pow(e.clientX - dragStartPos.x, 2) + 
      Math.pow(e.clientY - dragStartPos.y, 2)
    );
    
    if (moveDistance > 5) {
      setIsDragging(true); // 标记为正在拖动
    }
    
    const mapContainer = document.querySelector('[data-map-container]');
    if (!mapContainer) return;
    
    const rect = mapContainer.getBoundingClientRect();
    const x = ((e.clientX - rect.left - dragOffset.x) / rect.width) * 100;
    const y = ((e.clientY - rect.top - dragOffset.y) / rect.height) * 100;
    
    // 限制在地图范围内
    const clampedX = Math.max(0, Math.min(100, x));
    const clampedY = Math.max(0, Math.min(100, y));
    
    const updatedLandmarks = landmarks.map(l =>
      l.id === draggingLandmark
        ? { ...l, position: { top: `${clampedY}%`, left: `${clampedX}%` } }
        : l
    );
    setLandmarks(updatedLandmarks);
  };

  const handleMouseUp = () => {
    if (draggingLandmark) {
      // 如果真正拖动了，才保存位置
      if (isDragging) {
        saveLandmarks(landmarks);
      }
      setDraggingLandmark(null);
      setDragOffset({ x: 0, y: 0 });
      
      // 延迟重置拖动状态，防止触发点击事件
      setTimeout(() => {
        setIsDragging(false);
      }, 100);
    }
  };

  // 添加全局鼠标事件监听
  useEffect(() => {
    if (draggingLandmark) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggingLandmark, dragOffset, landmarks]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">
            苏州地标地图 <span className="text-lg text-purple-600 font-normal">（管理端）</span>
          </h1>
          <div className="flex gap-3">
            <button
              onClick={() => setShowPublishDialog(true)}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-all"
            >
              <Save className="w-5 h-5" />
              发布地图
            </button>
            <button
              onClick={() => setShowBackgroundEditor(true)}
              disabled={addStep > 0}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                addStep > 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-purple-500 text-white hover:bg-purple-600'
              }`}
            >
              <Upload className="w-5 h-5" />
              地图背景
            </button>
            <button
              onClick={startAddingLandmark}
              disabled={addStep > 0}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                addStep > 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              <Plus className="w-5 h-5" />
              添加地标
            </button>
          </div>
        </div>

        {addStep > 0 && (
          <div className="bg-white border-2 border-blue-400 rounded-lg p-6 mb-4 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4 flex-1">
                <div className="flex items-center gap-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                    addStep >= 1 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-400'
                  }`}>
                    1
                  </div>
                  <span className={`font-medium ${addStep >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
                    标记位置
                  </span>
                </div>
                
                <ChevronRight className="w-5 h-5 text-gray-300" />
                
                <div className="flex items-center gap-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                    addStep >= 2 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-400'
                  }`}>
                    2
                  </div>
                  <span className={`font-medium ${addStep >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
                    填写信息
                  </span>
                </div>
              </div>
              
              <button
                onClick={cancelAdding}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium"
              >
                取消
              </button>
            </div>

            {addStep === 1 && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="bg-blue-500 text-white rounded-full p-2 mt-1">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-blue-900 text-lg mb-2">请在地图上点击选择地标位置</h3>
                    <p className="text-blue-700">在下方地图的任意位置点击一下，即可标记地标位置</p>
                  </div>
                </div>
              </div>
            )}

            {addStep === 2 && (
              <div className="space-y-4">
                <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-700 mb-3">
                    <div className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">
                      ✓
                    </div>
                    <span className="font-bold">位置已标记成功！</span>
                  </div>
                  <p className="text-green-700 text-sm ml-8">如需修改位置，请点击地图上的黄色标记</p>
                </div>

                <div className="bg-white border-2 border-gray-200 rounded-lg p-5">
                  <h3 className="font-bold text-gray-800 text-lg mb-4">填写地标信息</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        地标名称 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="例如：拙政园、虎丘、平江路..."
                        value={editForm.name}
                        onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none text-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        地标图片
                      </label>
                      <label className="block cursor-pointer bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-dashed border-blue-300 rounded-lg p-6 hover:border-blue-400 transition-all">
                        <div className="flex flex-col items-center justify-center gap-2 text-blue-600">
                          <Upload className="w-8 h-8" />
                          <span className="font-medium">点击上传地标图片</span>
                          <span className="text-sm text-gray-500">支持 JPG、PNG 格式</span>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, 'image')}
                          className="hidden"
                        />
                      </label>
                      
                      {editForm.image && (
                        <div className="mt-3 border-2 border-green-200 rounded-lg p-3 bg-green-50">
                          <p className="text-sm text-green-700 font-medium mb-2">图片已上传</p>
                          <img 
                            src={editForm.image} 
                            alt="预览" 
                            className="w-32 h-32 object-cover rounded-lg shadow"
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        地标描述（可选）
                      </label>
                      <textarea
                        placeholder="介绍一下这个地标..."
                        value={editForm.description}
                        onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none"
                        rows="4"
                      />
                    </div>

                    <button
                      onClick={confirmAddLandmark}
                      className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 font-bold text-lg shadow-lg transition-all"
                    >
                      确认添加地标
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        
        <div 
          className={`relative bg-white rounded-xl shadow-2xl overflow-hidden ${addStep === 1 ? 'cursor-crosshair ring-4 ring-blue-400' : ''} ${draggingLandmark ? 'cursor-grabbing' : ''}`}
          style={{ minHeight: '600px' }}
          onClick={handleMapClick}
          data-map-container
        >
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: mapBackground 
                ? `url(${mapBackground})` 
                : 'linear-gradient(to bottom, #e0f2fe 0%, #bae6fd 50%, #a7f3d0 100%)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {!mapBackground && (
              <>
                <svg className="absolute inset-0 w-full h-full opacity-30">
                  <path d="M 100 300 Q 200 280 300 300 T 500 300" stroke="#60a5fa" strokeWidth="3" fill="none" />
                  <path d="M 150 400 Q 250 390 350 400 T 550 400" stroke="#60a5fa" strokeWidth="2" fill="none" />
                  <path d="M 200 200 Q 300 180 400 200 T 600 200" stroke="#60a5fa" strokeWidth="2" fill="none" />
                </svg>
                
                <div className="absolute top-4 left-4 bg-white bg-opacity-90 px-4 py-2 rounded-lg shadow-md">
                  <p className="text-sm font-medium text-gray-600">苏州市</p>
                  <p className="text-xs text-gray-500">Suzhou, Jiangsu</p>
                </div>
              </>
            )}
          </div>

          {landmarks.map((landmark) => (
            <div
              key={landmark.id}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 group z-10 ${
                draggingLandmark === landmark.id ? 'cursor-grabbing scale-110 z-50' : 'cursor-grab'
              } ${addStep > 0 ? 'pointer-events-none' : ''}`}
              style={landmark.position}
              onMouseDown={(e) => handleMouseDown(e, landmark)}
              onClick={(e) => {
                e.stopPropagation();
                // 只有在没有拖动的情况下才触发点击
                if (addStep === 0 && !isDragging && !draggingLandmark) {
                  setSelectedLandmark(landmark);
                }
              }}
            >
              <div className="relative">
                <div className={`w-16 h-16 rounded-full overflow-hidden border-4 border-white shadow-lg transition-all ${
                  draggingLandmark === landmark.id 
                    ? 'shadow-2xl ring-4 ring-blue-400' 
                    : 'group-hover:scale-110 group-hover:shadow-xl'
                }`}>
                  <img
                    src={landmark.thumbnail || landmark.image}
                    alt={landmark.name}
                    className="w-full h-full object-cover pointer-events-none select-none"
                    draggable="false"
                  />
                </div>
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
                  <MapPin className={`w-6 h-6 ${
                    draggingLandmark === landmark.id ? 'text-blue-500 fill-blue-500' : 'text-red-500 fill-red-500'
                  }`} />
                </div>
              </div>
              
              <div className={`absolute top-full mt-2 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-800 text-white px-3 py-1 rounded text-sm transition-opacity pointer-events-none z-20 ${
                draggingLandmark === landmark.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}>
                {draggingLandmark === landmark.id ? '拖动中...' : landmark.name}
              </div>
            </div>
          ))}

          {addStep >= 1 && tempMarkerPosition && (
            <div
              className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
              style={tempMarkerPosition}
              onClick={cancelTempMarker}
            >
              <div className="relative cursor-pointer group animate-bounce">
                <div className="w-20 h-20 rounded-full bg-yellow-400 border-4 border-white shadow-2xl flex items-center justify-center">
                  <MapPin className="w-10 h-10 text-white fill-white" />
                </div>
                <div className="absolute top-full mt-3 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg">
                  点击可重新选择位置
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 bg-white rounded-lg p-4 shadow-md">
          <p className="text-gray-600 text-center">
            提示：点击"地图背景"上传真实地图 | 点击"添加地标"按照步骤添加景点 | 点击地标查看详情 | <span className="font-bold text-blue-600">按住地标可拖动调整位置</span> | <span className="font-bold text-green-600">完成编辑后点击"发布地图"分享给访客</span>
          </p>
        </div>
      </div>

      {/* 发布对话框 */}
      {showPublishDialog && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowPublishDialog(false)}
        >
          <div 
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <Save className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">发布地图</h2>
              <p className="text-gray-600">
                发布后，访客将能够查看您编辑的地图和地标信息
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h3 className="font-bold text-blue-900 mb-2">发布内容：</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>✓ {landmarks.length} 个地标</li>
                <li>✓ {mapBackground ? '自定义地图背景' : '默认地图背景'}</li>
                <li>✓ 所有地标的图片和描述</li>
              </ul>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                ⚠️ <strong>注意：</strong>发布后的内容将对所有访客可见。访客只能查看，无法编辑。
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowPublishDialog(false)}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-colors"
              >
                取消
              </button>
              <button
                onClick={publishMap}
                className="flex-1 px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium transition-colors"
              >
                确认发布
              </button>
            </div>
          </div>
        </div>
      )}

      {showBackgroundEditor && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowBackgroundEditor(false)}
        >
          <div 
            className="bg-white rounded-xl max-w-xl w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">设置地图背景</h2>
              <button
                onClick={() => setShowBackgroundEditor(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              {mapBackground && (
                <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
                  <p className="text-sm text-gray-600 p-2 bg-gray-50">当前背景：</p>
                  <img 
                    src={mapBackground} 
                    alt="当前地图背景" 
                    className="w-full h-48 object-cover"
                  />
                </div>
              )}

              <div>
                <label className="block cursor-pointer bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-dashed border-purple-300 rounded-lg p-8 hover:border-purple-400 transition-all">
                  <div className="flex flex-col items-center justify-center gap-3 text-purple-600">
                    <Upload className="w-12 h-12" />
                    <span className="text-lg font-medium">点击上传苏州地图图片</span>
                    <span className="text-sm text-gray-500">支持 JPG、PNG 格式</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBackgroundUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {mapBackground && (
                <button
                  onClick={deleteBackground}
                  className="w-full px-4 py-3 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-5 h-5" />
                  删除背景
                </button>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  提示：建议上传清晰的苏州地图图片，可以是地图截图、行政区划图或手绘地图。
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedLandmark && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => {
            setSelectedLandmark(null);
            setIsEditing(false);
          }}
        >
          <div 
            className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {isEditing ? (
              <>
                {/* 编辑模式 */}
                <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center z-10">
                  <h2 className="text-xl font-bold text-gray-800">编辑地标</h2>
                  <div className="flex gap-2">
                    <button
                      onClick={saveEdit}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2 font-medium"
                    >
                      <Save className="w-4 h-4" />
                      保存
                    </button>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      取消
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">地标名称</label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none text-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">地标图片</label>
                    <label className="block cursor-pointer bg-blue-50 border-2 border-dashed border-blue-300 rounded-lg p-4 hover:border-blue-400 transition-colors">
                      <div className="flex items-center justify-center gap-2 text-blue-600">
                        <Upload className="w-5 h-5" />
                        <span>点击上传新图片</span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'image')}
                        className="hidden"
                      />
                    </label>
                    {editForm.image && (
                      <img
                        src={editForm.image}
                        alt="预览"
                        className="mt-3 w-full h-64 object-cover rounded-lg shadow-md"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">地标简介</label>
                    <textarea
                      value={editForm.description}
                      onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none"
                      rows="6"
                      placeholder="输入地标描述..."
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* 查看模式 */}
                <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 z-10">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h2 className="text-3xl font-bold mb-2">{selectedLandmark.name}</h2>
                      <div className="flex items-center gap-2 text-blue-100">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">苏州地标</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedLandmark(null);
                        setIsEditing(false);
                      }}
                      className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                {/* 地标图片 */}
                <div className="relative">
                  <img
                    src={selectedLandmark.image}
                    alt={selectedLandmark.name}
                    className="w-full h-80 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                </div>

                {/* 地标信息 */}
                <div className="p-6 space-y-6">
                  {/* 简介部分 */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                      <div className="w-1 h-5 bg-blue-500 rounded"></div>
                      地标简介
                    </h3>
                    <p className="text-gray-700 leading-relaxed text-base">
                      {selectedLandmark.description}
                    </p>
                  </div>

                  {/* 操作按钮 */}
                  <div className="pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => startEditing(selectedLandmark)}
                        className="px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 font-medium"
                      >
                        <Edit2 className="w-4 h-4" />
                        编辑地标
                      </button>
                      <button
                        onClick={() => deleteLandmark(selectedLandmark.id)}
                        className="px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2 font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                        删除地标
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SuzhouMap;