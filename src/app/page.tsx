"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { mockupProducts, getProductById, type MockupProduct } from "../config/products";

export default function Home() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [mockupReady, setMockupReady] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [imageScale, setImageScale] = useState(1);
  const [imageX, setImageX] = useState(0);
  const [imageY, setImageY] = useState(0);
  const [blendMode, setBlendMode] =
    useState<GlobalCompositeOperation>("multiply");
  const [opacity, setOpacity] = useState(1);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [canvasX, setCanvasX] = useState(0);
  const [canvasY, setCanvasY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string | null>(null);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [showResizeHandles, setShowResizeHandles] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<MockupProduct>(mockupProducts[0]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Draw resize handles around the image
  const drawResizeHandles = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      width: number,
      height: number
    ) => {
      const handleSize = 12;
      const handleColor = "#3b82f6";
      const borderColor = "#1d4ed8";

      // Draw selection border
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(x - 2, y - 2, width + 4, height + 4);
      ctx.setLineDash([]);

      // Handle positions
      const handles = [
        { id: "nw", x: x - handleSize / 2, y: y - handleSize / 2 }, // top-left
        { id: "ne", x: x + width - handleSize / 2, y: y - handleSize / 2 }, // top-right
        { id: "sw", x: x - handleSize / 2, y: y + height - handleSize / 2 }, // bottom-left
        {
          id: "se",
          x: x + width - handleSize / 2,
          y: y + height - handleSize / 2,
        }, // bottom-right
      ];

      // Draw handles
      handles.forEach((handle) => {
        ctx.fillStyle = handleColor;
        ctx.fillRect(handle.x, handle.y, handleSize, handleSize);
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(handle.x, handle.y, handleSize, handleSize);
      });
    },
    []
  );

  // Check if mouse is over a resize handle
  const getResizeHandle = useCallback(
    (
      mouseX: number,
      mouseY: number,
      imgX: number,
      imgY: number,
      imgWidth: number,
      imgHeight: number
    ) => {
      const handleSize = 12;
      const tolerance = 6;

      const handles = [
        { id: "nw", x: imgX - handleSize / 2, y: imgY - handleSize / 2 },
        {
          id: "ne",
          x: imgX + imgWidth - handleSize / 2,
          y: imgY - handleSize / 2,
        },
        {
          id: "sw",
          x: imgX - handleSize / 2,
          y: imgY + imgHeight - handleSize / 2,
        },
        {
          id: "se",
          x: imgX + imgWidth - handleSize / 2,
          y: imgY + imgHeight - handleSize / 2,
        },
      ];

      for (const handle of handles) {
        if (
          mouseX >= handle.x - tolerance &&
          mouseX <= handle.x + handleSize + tolerance &&
          mouseY >= handle.y - tolerance &&
          mouseY <= handle.y + handleSize + tolerance
        ) {
          return handle.id;
        }
      }
      return null;
    },
    []
  );

  // Generate mockup function
  const generateMockup = useCallback(async () => {
    if (!uploadedImage || !canvasRef.current) return;

    setIsGenerating(true);

    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = 600;
      canvas.height = 600;

      const cushionBase = new window.Image();
      const userImage = new window.Image();
      cushionBase.crossOrigin = "anonymous";
      userImage.crossOrigin = "anonymous";

      const imageLoadPromise = new Promise<void>((resolve, reject) => {
        let loadedCount = 0;

        const checkBothLoaded = () => {
          loadedCount++;
          if (loadedCount === 2) {
            resolve();
          }
        };

        cushionBase.onload = checkBothLoaded;
        cushionBase.onerror = () => {
          console.log("Cushion base failed to load, continuing with fallback");
          checkBothLoaded();
        };

        userImage.onload = checkBothLoaded;
        userImage.onerror = () =>
          reject(new Error("Failed to load user image"));
      });

      const timeoutPromise = new Promise<void>((_, reject) => {
        setTimeout(() => reject(new Error("Generation timeout")), 10000);
      });

      cushionBase.src = selectedProduct.image;
      userImage.src = uploadedImage;

      await Promise.race([imageLoadPromise, timeoutPromise]);

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw cushion base or fallback
      if (cushionBase.complete && cushionBase.naturalWidth > 0) {
        const baseAspect = cushionBase.naturalWidth / cushionBase.naturalHeight;
        let baseWidth, baseHeight, baseX, baseY;

        if (baseAspect > 1) {
          baseHeight = canvas.height;
          baseWidth = baseHeight * baseAspect;
          baseX = (canvas.width - baseWidth) / 2;
          baseY = 0;
        } else {
          baseWidth = canvas.width;
          baseHeight = baseWidth / baseAspect;
          baseX = 0;
          baseY = (canvas.height - baseHeight) / 2;
        }

        ctx.drawImage(cushionBase, baseX, baseY, baseWidth, baseHeight);
      } else {
        // Fallback cushion design
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        const gradient = ctx.createRadialGradient(
          centerX,
          centerY - 50,
          0,
          centerX,
          centerY,
          250
        );
        gradient.addColorStop(0, "#f1f5f9");
        gradient.addColorStop(0.5, "#e2e8f0");
        gradient.addColorStop(1, "#cbd5e1");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(75, 75, canvas.width - 150, canvas.height - 150, 25);
        ctx.fill();

        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(75, 75, canvas.width - 150, canvas.height - 150, 25);
        ctx.stroke();
      }

      // Apply filters and blend mode
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
      ctx.globalCompositeOperation = blendMode;
      ctx.globalAlpha = opacity;

      // Calculate and draw user image using product boundaries
      const bounds = selectedProduct.boundaries;
      const boundaryX = canvas.width * bounds.x;
      const boundaryY = canvas.height * bounds.y;
      const boundaryWidth = canvas.width * bounds.width;
      const boundaryHeight = canvas.height * bounds.height;

      const userAspect = userImage.naturalWidth / userImage.naturalHeight;
      const maxSize = Math.min(boundaryWidth, boundaryHeight);
      let userWidth, userHeight;

      if (userAspect > 1) {
        userWidth = maxSize * imageScale * selectedProduct.defaultScale;
        userHeight = userWidth / userAspect;
      } else {
        userHeight = maxSize * imageScale * selectedProduct.defaultScale;
        userWidth = userHeight * userAspect;
      }

      // Position within the boundary area
      const centerBoundaryX = boundaryX + boundaryWidth / 2;
      const centerBoundaryY = boundaryY + boundaryHeight / 2;
      const userX = centerBoundaryX - userWidth / 2 + imageX + canvasX;
      const userY = centerBoundaryY - userHeight / 2 + imageY + canvasY;

      ctx.drawImage(userImage, userX, userY, userWidth, userHeight);

      // Reset context
      ctx.filter = "none";
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      // Draw resize handles if enabled
      if (showResizeHandles) {
        drawResizeHandles(ctx, userX, userY, userWidth, userHeight);
      }

      setMockupReady(true);
      setShowControls(true);
    } catch (error) {
      console.error("Error generating mockup:", error);
      displayBaseCushion();
    } finally {
      setIsGenerating(false);
    }
  }, [
    uploadedImage,
    imageScale,
    imageX,
    imageY,
    blendMode,
    opacity,
    brightness,
    contrast,
    canvasX,
    canvasY,
    selectedProduct,
    showResizeHandles,
    drawResizeHandles,
  ]);

  // Load and display base cushion image
  const displayBaseCushion = useCallback(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 600;
    canvas.height = 600;

    const productBase = new window.Image();
    productBase.crossOrigin = "anonymous";

    productBase.onload = () => {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const imgAspect = productBase.naturalWidth / productBase.naturalHeight;
      let drawWidth, drawHeight, drawX, drawY;

      if (imgAspect > 1) {
        drawHeight = canvas.height;
        drawWidth = drawHeight * imgAspect;
        drawX = (canvas.width - drawWidth) / 2;
        drawY = 0;
      } else {
        drawWidth = canvas.width;
        drawHeight = drawWidth / imgAspect;
        drawX = 0;
        drawY = (canvas.height - drawHeight) / 2;
      }

      ctx.drawImage(productBase, drawX, drawY, drawWidth, drawHeight);

      // Add upload overlay
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "white";
      ctx.font = "24px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        "Click to Upload Your Design",
        canvas.width / 2,
        canvas.height / 2 - 20
      );

      ctx.font = "16px Inter, Arial, sans-serif";
      ctx.fillText(
        `Your image will be placed on this ${selectedProduct.name.toLowerCase()}`,
        canvas.width / 2,
        canvas.height / 2 + 20
      );
    };

    productBase.onerror = () => {
      // Fallback design
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      const gradient = ctx.createRadialGradient(
        centerX,
        centerY - 50,
        0,
        centerX,
        centerY,
        250
      );
      gradient.addColorStop(0, "#f1f5f9");
      gradient.addColorStop(0.5, "#e2e8f0");
      gradient.addColorStop(1, "#cbd5e1");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(75, 75, canvas.width - 150, canvas.height - 150, 25);
      ctx.fill();

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(75, 75, canvas.width - 150, canvas.height - 150, 25);
      ctx.stroke();

      // Overlay
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "white";
      ctx.font = "bold 24px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
      ctx.shadowBlur = 4;
      ctx.fillText("Click to Upload Your Design", centerX, centerY - 20);

      ctx.font = "16px Inter, Arial, sans-serif";
      ctx.fillText(
        "Your image will be placed on this cushion",
        centerX,
        centerY + 20
      );

      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
    };

    productBase.src = selectedProduct.image;
  }, [selectedProduct]);

  // Auto-generate mockup when image is uploaded
  useEffect(() => {
    if (uploadedImage && !isGenerating && !mockupReady) {
      generateMockup();
    }
  }, [uploadedImage, isGenerating, mockupReady, generateMockup]);

  // Load base cushion on mount
  useEffect(() => {
    displayBaseCushion();
  }, [displayBaseCushion]);

  const handleImageUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setUploadedImage(result);
          setMockupReady(false);
          setShowControls(false);
          // Reset controls with selected product defaults
          setImageScale(selectedProduct.defaultScale);
          setImageX(0);
          setImageY(0);
          setBlendMode("multiply");
          setOpacity(1);
          setBrightness(100);
          setContrast(100);
          setCanvasX(0);
          setCanvasY(0);
        };
        reader.readAsDataURL(file);
      }
    },
    [selectedProduct]
  );

  const downloadMockup = useCallback(() => {
    if (!canvasRef.current || !mockupReady) return;

    const canvas = canvasRef.current;
    const link = document.createElement("a");
    link.download = `${selectedProduct.name.toLowerCase().replace(/\s+/g, '-')}-mockup.png`;
    link.href = canvas.toDataURL();
    link.click();
  }, [mockupReady, selectedProduct]);

  const handleCanvasClick = useCallback(() => {
    if (!uploadedImage) {
      fileInputRef.current?.click();
    }
  }, [uploadedImage]);

  // Canvas mouse handlers
  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!showControls || !canvasRef.current) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // Convert to canvas coordinates
      const canvas = canvasRef.current;
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const canvasMouseX = mouseX * scaleX;
      const canvasMouseY = mouseY * scaleY;

      if (showResizeHandles) {
        // Calculate current image position and size for handle detection
        const maxSize = Math.min(canvas.width, canvas.height) * 0.6;
        let userWidth, userHeight;

        // This is a simplified calculation - in a real app you'd want to store these values
        if (uploadedImage) {
          const img = new Image();
          img.onload = () => {
            const userAspect = img.naturalWidth / img.naturalHeight;
            if (userAspect > 1) {
              userWidth = maxSize * imageScale;
              userHeight = userWidth / userAspect;
            } else {
              userHeight = maxSize * imageScale;
              userWidth = userHeight * userAspect;
            }

            const userX = canvas.width / 2 - userWidth / 2 + imageX + canvasX;
            const userY = canvas.height / 2 - userHeight / 2 + imageY + canvasY;

            const handle = getResizeHandle(
              canvasMouseX,
              canvasMouseY,
              userX,
              userY,
              userWidth,
              userHeight
            );

            if (handle) {
              setIsResizing(true);
              setResizeHandle(handle);
            } else {
              setIsDragging(true);
            }
          };
          img.src = uploadedImage;
        }
      } else {
        setIsDragging(true);
      }

      setLastMousePos({
        x: canvasMouseX,
        y: canvasMouseY,
      });
    },
    [
      showControls,
      showResizeHandles,
      imageScale,
      imageX,
      imageY,
      canvasX,
      canvasY,
      uploadedImage,
      getResizeHandle,
    ]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if ((!isDragging && !isResizing) || !showControls || !canvasRef.current)
        return;

      const rect = e.currentTarget.getBoundingClientRect();
      const canvas = canvasRef.current;
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const canvasMouseX = (e.clientX - rect.left) * scaleX;
      const canvasMouseY = (e.clientY - rect.top) * scaleY;

      if (isResizing && resizeHandle) {
        const deltaX = canvasMouseX - lastMousePos.x;
        const deltaY = canvasMouseY - lastMousePos.y;

        // Calculate scale change based on resize handle
        const scaleFactor = 0.005; // Adjust sensitivity
        let scaleChange = 0;

        switch (resizeHandle) {
          case "se": // bottom-right - increase size
            scaleChange = (deltaX + deltaY) * scaleFactor;
            break;
          case "nw": // top-left - decrease size (opposite direction)
            scaleChange = -(deltaX + deltaY) * scaleFactor;
            break;
          case "ne": // top-right
            scaleChange = (deltaX - deltaY) * scaleFactor;
            break;
          case "sw": // bottom-left
            scaleChange = (-deltaX + deltaY) * scaleFactor;
            break;
        }

        const newScale = Math.max(0.1, Math.min(3, imageScale + scaleChange));
        setImageScale(newScale);
      } else if (isDragging) {
        const deltaX = canvasMouseX - lastMousePos.x;
        const deltaY = canvasMouseY - lastMousePos.y;

        setCanvasX((prev) => prev + deltaX);
        setCanvasY((prev) => prev + deltaY);
      }

      setLastMousePos({ x: canvasMouseX, y: canvasMouseY });
    },
    [
      isDragging,
      isResizing,
      resizeHandle,
      lastMousePos,
      showControls,
      imageScale,
    ]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeHandle(null);
  }, []);

  // Update mockup when controls change
  useEffect(() => {
    if (mockupReady && uploadedImage) {
      generateMockup();
    }
  }, [
    mockupReady,
    uploadedImage,
    generateMockup,
    imageScale,
    imageX,
    imageY,
    blendMode,
    opacity,
    brightness,
    contrast,
    canvasX,
    canvasY,
  ]);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Professional Mockup Generator
          </h1>
          <p className="text-xl text-gray-600">
            Upload your design and create professional mockups for various products
          </p>
        </div>

        {/* Product Selector */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Choose Your Product
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {mockupProducts.map((product) => (
              <button
                key={product.id}
                onClick={() => {
                  setSelectedProduct(product);
                  setImageScale(product.defaultScale);
                  // Reset position when changing products
                  setImageX(0);
                  setImageY(0);
                  setCanvasX(0);
                  setCanvasY(0);
                }}
                className={`p-4 rounded-lg border-2 transition-all text-center ${
                  selectedProduct.id === product.id
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-200 hover:border-gray-300 text-gray-700"
                }`}
              >
                <div className="text-2xl mb-2">
                  {product.category === 'pillow' && '🛏️'}
                  {product.category === 'tshirt' && '👕'}
                  {product.category === 'mug' && '☕'}
                  {product.category === 'poster' && '🖼️'}
                  {product.category === 'bag' && '👜'}
                </div>
                <div className="text-sm font-medium">{product.name}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Canvas Area */}
            <div className="space-y-4">
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  width={600}
                  height={600}
                  className={`w-full max-w-md mx-auto border-2 border-gray-300 rounded-lg shadow-sm ${
                    !uploadedImage
                      ? "cursor-pointer"
                      : showControls
                      ? showResizeHandles
                        ? "cursor-crosshair"
                        : "cursor-move"
                      : "cursor-default"
                  }`}
                  onClick={handleCanvasClick}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                />

                {isGenerating && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                    <div className="bg-white p-4 rounded-lg shadow-lg flex items-center space-x-3">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      <span className="text-gray-700 font-medium">
                        Generating mockup...
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />

              {mockupReady && (
                <button
                  onClick={downloadMockup}
                  className="w-full bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  Download Mockup
                </button>
              )}
            </div>

            {/* Controls Panel */}
            {showControls && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  Customize Your Design
                </h3>

                <div className="space-y-4">
                  {/* Resize Mode Toggle */}
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">
                      Visual Resize Mode
                    </span>
                    <button
                      onClick={() => setShowResizeHandles(!showResizeHandles)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        showResizeHandles ? "bg-blue-600" : "bg-gray-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          showResizeHandles ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Scale: {imageScale.toFixed(2)}
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="3"
                      step="0.1"
                      value={imageScale}
                      onChange={(e) =>
                        setImageScale(parseFloat(e.target.value))
                      }
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Horizontal Position: {imageX}
                    </label>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={imageX}
                      onChange={(e) => setImageX(parseInt(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Vertical Position: {imageY}
                    </label>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={imageY}
                      onChange={(e) => setImageY(parseInt(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Blend Mode
                    </label>
                    <select
                      value={blendMode}
                      onChange={(e) =>
                        setBlendMode(e.target.value as GlobalCompositeOperation)
                      }
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="source-over">Normal</option>
                      <option value="multiply">Multiply</option>
                      <option value="screen">Screen</option>
                      <option value="overlay">Overlay</option>
                      <option value="soft-light">Soft Light</option>
                      <option value="hard-light">Hard Light</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Opacity: {Math.round(opacity * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={opacity}
                      onChange={(e) => setOpacity(parseFloat(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Brightness: {brightness}%
                    </label>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      value={brightness}
                      onChange={(e) => setBrightness(parseInt(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contrast: {contrast}%
                    </label>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      value={contrast}
                      onChange={(e) => setContrast(parseInt(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600 mb-2">💡 Tips:</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>
                      • Toggle Visual Resize Mode to drag corners and resize
                    </li>
                    <li>• Drag the canvas to reposition your image</li>
                    <li>• Use blend modes for different effects</li>
                    <li>• Adjust brightness/contrast for better integration</li>
                  </ul>
                </div>
              </div>
            )}

            {!showControls && !isGenerating && (
              <div className="flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg
                      className="w-8 h-8 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Upload Your Design
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Click on the cushion to upload your image and create a
                    professional mockup
                  </p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Choose Image
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
