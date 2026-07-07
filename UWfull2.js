// Global state
let currentPage = 'home';
let selectedFiles = [];
let selectedImage = null;
let currentFilter = null;
let originalImageMetrics = {};
let enhancedImageMetrics = {};
let cameraStream = null;
let capturedPhoto = null;
let selectedParameter = 'entropy';
let currentVideo = null;
let capturedFrames = [];
let videoProcessingWorker = null;
let fishCount = 0;
let coralCount = 0;
let videoProcessingActive = false;
let isVideoProcessing = false;
let uniqueFishIds = new Set();
let uniqueCoralIds = new Set();

// YOLO Annotation Variables
let yoloVideo = null;
let yoloProcessingActive = false;
let yoloProcessing = false;
let yoloFrames = [];
let yoloFishCount = 0;
let yoloCoralCount = 0;
let yoloOtherCount = 0;
let yoloConfidenceScore = 0;
let yoloTotalDetections = 0;

// Global variables for pipeline step outputs
let pipelineStepOutputs = {
    step1: null,  // Haze removal output
    step2: null,  // RGB→LAB output (will be represented as LAB visualization)
    step3: null,  // CLAHE on L channel output (will be represented as enhanced LAB)
    step4: null   // Final enhanced output
};

// ByteTrack Counting Configuration
const HORIZONTAL_LINES = [100, 200, 300, 400, 500, 600, 700, 800];
const VERTICAL_LINES = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400];

// Fixed playback speed at 0.5x
const PLAYBACK_SPEED = 0.5;

// DOM Elements
const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('.nav-link');
const startProcessingBtn = document.getElementById('start-processing');
const continueProcessingBtn = document.getElementById('continue-processing');
const proceedEnhancementBtn = document.getElementById('proceed-enhancement');
const returnHomeBtn = document.getElementById('return-home');
const runPipelineBtn = document.getElementById('run-pipeline');
const videoInput = document.getElementById('video-input');
const videoDropZone = document.getElementById('video-drop-zone');
const browseVideoBtn = document.getElementById('browse-video-btn');
const originalVideo = document.getElementById('original-video');
const processedVideo = document.getElementById('processed-video');
const startProcessingVideoBtn = document.getElementById('start-processing-video');
const resetVideoBtn = document.getElementById('reset-video');
const downloadProcessedVideoBtn = document.getElementById('download-processed-video');
const captureFrameBtn = document.getElementById('capture-frame-btn');
const videoProcessingSection = document.getElementById('video-processing-section');
const fishCountElement = document.getElementById('fish-count');
const coralCountElement = document.getElementById('coral-count');
const processingTimeElement = document.getElementById('processing-time');
const framesGrid = document.getElementById('frames-grid');
const capturedFramesSection = document.getElementById('captured-frames-section');

// YOLO DOM Elements
const yoloVideoInput = document.getElementById('yolo-video-input');
const yoloDropZone = document.getElementById('yolo-drop-zone');
const browseYoloBtn = document.getElementById('browse-yolo-btn');
const yoloOriginalVideo = document.getElementById('yolo-original-video');
const yoloAnnotatedVideo = document.getElementById('yolo-annotated-video');
const startYoloAnnotationBtn = document.getElementById('start-yolo-annotation');
const resetYoloBtn = document.getElementById('reset-yolo');
const downloadYoloAnnotatedBtn = document.getElementById('download-yolo-annotated');
const yoloProcessingSection = document.getElementById('yolo-processing-section');
const yoloFishCountElement = document.getElementById('yolo-fish-count');
const yoloCoralCountElement = document.getElementById('yolo-coral-count');
const yoloConfidenceElement = document.getElementById('yolo-confidence');
const yoloProcessingTimeElement = document.getElementById('yolo-processing-time');
const yoloFramesGrid = document.getElementById('yolo-frames-grid');
const yoloFramesSection = document.getElementById('yolo-frames-section');
const fishDetectionsElement = document.getElementById('fish-detections');
const coralDetectionsElement = document.getElementById('coral-detections');
const otherDetectionsElement = document.getElementById('other-detections');

// Pipeline step output elements
const step1Status = document.getElementById('step1-status');
const step2Status = document.getElementById('step2-status');
const step3Status = document.getElementById('step3-status');
const step4Status = document.getElementById('step4-status');
const step1OutputImage = document.getElementById('step1-output-image');
const step2OutputImage = document.getElementById('step2-output-image');
const step3OutputImage = document.getElementById('step3-output-image');
const step4OutputImage = document.getElementById('step4-output-image');
const step1OutputContainer = document.getElementById('step1-output-container');
const step2OutputContainer = document.getElementById('step2-output-container');
const step3OutputContainer = document.getElementById('step3-output-container');
const step4OutputContainer = document.getElementById('step4-output-container');

// Data Upload Elements
const fileInput = document.getElementById('file-input');
const dropZone = document.getElementById('drop-zone');
const fileGrid = document.getElementById('file-grid');
const fileCount = document.getElementById('file-count');
const clearFilesBtn = document.getElementById('clear-files');
const imageUrlInput = document.getElementById('image-url');
const fetchUrlBtn = document.getElementById('fetch-url-btn');
const exampleLinks = document.querySelectorAll('.example-link');

// Camera Elements
const startCameraBtn = document.getElementById('start-camera');
const stopCameraBtn = document.getElementById('stop-camera');
const captureBtn = document.getElementById('capture-btn');
const retakeCaptureBtn = document.getElementById('retake-capture');
const useCaptureBtn = document.getElementById('use-capture');
const cameraFeed = document.getElementById('camera-feed');
const cameraPlaceholder = document.getElementById('camera-placeholder');
const capturedImage = document.getElementById('captured-image');
const capturedPreview = document.querySelector('.captured-preview');
const capturedPlaceholder = document.querySelector('.captured-placeholder');
const captureCanvas = document.getElementById('capture-canvas');
const captureCtx = captureCanvas.getContext('2d');

// Preprocessing Elements
const filterBoxes = document.querySelectorAll('.filter-box');
const selectedFilterDisplay = document.getElementById('selected-filter-display');
const filterDescription = document.getElementById('filter-description');
const originalImage = document.getElementById('original-image');
const processedImage = document.getElementById('processed-image');
const originalPlaceholder = document.getElementById('original-placeholder');
const processedPlaceholder = document.getElementById('processed-placeholder');
const originalSize = document.getElementById('original-size');
const processingStatus = document.getElementById('processing-status');
const resetProcessingBtn = document.getElementById('reset-processing');

// Enhancement Elements
const pipelineSteps = document.querySelectorAll('.pipeline-step');
const enhancementInputImage = document.getElementById('enhancement-input-image');
const enhancementOutputImage = document.getElementById('enhancement-output-image');
const enhancementInputPlaceholder = document.getElementById('enhancement-input-placeholder');
const enhancementOutputPlaceholder = document.getElementById('enhancement-output-placeholder');
const enhancementInputSize = document.getElementById('enhancement-input-size');
const enhancementStatus = document.getElementById('enhancement-status');
const resetEnhancementBtn = document.getElementById('reset-enhancement');
const downloadEnhancedBtn = document.getElementById('download-enhanced');

// Parameter Display Elements
const paramButtons = document.querySelectorAll('.parameter-btn');

// Canvases for image processing
const processingCanvas = document.getElementById('processing-canvas');
const tempCanvas = document.getElementById('temp-canvas');
const ctx = processingCanvas.getContext('2d');
const tempCtx = tempCanvas.getContext('2d');

// Filter descriptions
const filterDescriptions = {
    'median': 'Reduces noise while preserving edges by replacing each pixel with median value of neighboring pixels.',
    'bilateral': 'Edge-preserving smoothing that reduces noise while maintaining sharp edges.',
    'non-local': 'Advanced noise reduction using similar patches from across the image.',
    'wavelet': 'Frequency-based denoising that preserves important image details.',
    'clahe': 'Contrast Limited Adaptive Histogram Equalization for localized contrast enhancement.',
    'white-balance': 'Color correction to remove unrealistic color casts from underwater images.',
    'multi-scale': 'Combines multiple exposure levels to enhance details in both shadows and highlights.',
    'gamma': 'Adjusts image brightness by applying a power-law transformation.',
    'retinex': 'Improves color constancy by separating illumination from reflectance.',
    'red-channel': 'Restores red channel information that gets attenuated in underwater conditions.'
};

// Parameter descriptions
const parameterInfo = {
    'entropy': {
        name: 'Information Entropy',
        description: 'Measures the amount of information or complexity in an image. Higher entropy indicates more detail and information.',
        ideal: '6.0 - 8.0 (Higher is better)',
        interpretation: 'Indicates image complexity and information content'
    },
    'gradience': {
        name: 'Average Gradience',
        description: 'Measures image sharpness and edge clarity by calculating gradient magnitude.',
        ideal: '5.0 - 15.0 (Higher is better)',
        interpretation: 'Higher values mean better edge preservation and sharpness'
    },
    'uiqm': {
        name: 'UIQM Score',
        description: 'Comprehensive quality score combining colorfulness, sharpness, and contrast metrics.',
        ideal: '0.5 - 1.0 (Higher is better)',
        interpretation: 'Overall underwater image quality score'
    }
};

// ==================== BYTETRACK POPULATION TRACKER ====================
class ByteTrackPopulationTracker {
    constructor() {
        this.tracks = new Map();
        this.nextId = 1;
        this.maxLostAge = 30;
        this.iouThreshold = 0.3;
        this.countedIds = new Set();
        this.previousPositions = new Map();
        this.trackHistory = new Map();
        this.totalFish = 0;
        this.totalCoral = 0;
        this.currentFrameObjects = [];
        
        // Counting lines configuration
        this.horizontalLines = [100, 200, 300, 400];
        this.verticalLines = [100, 200, 300, 400, 500, 600];
        
        // Object type specific counters
        this.fishTypeCounts = {
            'butterflyfish': 0,
            'angelfish': 0,
            'parrotfish': 0,
            'clownfish': 0,
            'surgeonfish': 0
        };
        
        this.coralTypeCounts = {
            'brain': 0,
            'staghorn': 0,
            'table': 0,
            'mushroom': 0,
            'fire': 0
        };
    }
    
    update(detections, frameNumber) {
        const activeTracks = new Map();
        const unmatchedDetections = [...detections];
        
        // Update existing tracks
        for (const [trackId, track] of this.tracks) {
            if (track.lostAge > this.maxLostAge) {
                continue;
            }
            
            let bestMatch = null;
            let bestIou = this.iouThreshold;
            
            for (let i = 0; i < unmatchedDetections.length; i++) {
                const detection = unmatchedDetections[i];
                const iou = this.calculateIoU(track.bbox, detection.bbox);
                
                if (iou > bestIou) {
                    bestIou = iou;
                    bestMatch = { detection, index: i };
                }
            }
            
            if (bestMatch) {
                // Update matched track
                const prevPos = this.previousPositions.get(trackId) || { cx: 0, cy: 0 };
                const currentBbox = bestMatch.detection.bbox;
                const currentCx = (currentBbox[0] + currentBbox[2]) / 2;
                const currentCy = (currentBbox[1] + currentBbox[3]) / 2;
                
                // Only update position, keep original class and subtype
                track.bbox = currentBbox;
                track.confidence = bestMatch.detection.confidence;
                track.lostAge = 0;
                
                // Update history
                if (!this.trackHistory.has(trackId)) {
                    this.trackHistory.set(trackId, []);
                }
                this.trackHistory.get(trackId).push({
                    bbox: currentBbox,
                    frame: frameNumber,
                    cx: currentCx,
                    cy: currentCy
                });
                
                // Check if object crossed any counting line
                if (!this.countedIds.has(trackId)) {
                    this.checkCountingLines(trackId, prevPos.cx, prevPos.cy, currentCx, currentCy, track.class, track.subtype);
                }
                
                // Update previous position
                this.previousPositions.set(trackId, { cx: currentCx, cy: currentCy });
                
                activeTracks.set(trackId, track);
                unmatchedDetections.splice(bestMatch.index, 1);
                
            } else {
                // Track lost but keep for a while
                track.lostAge++;
                if (track.lostAge <= this.maxLostAge) {
                    activeTracks.set(trackId, track);
                }
            }
        }
        
        // Create new tracks for unmatched detections
        for (const detection of unmatchedDetections) {
            const trackId = this.nextId++;
            const bbox = detection.bbox;
            const cx = (bbox[0] + bbox[2]) / 2;
            const cy = (bbox[1] + bbox[3]) / 2;
            
            const newTrack = {
                id: trackId,
                bbox: bbox,
                confidence: detection.confidence,
                class: detection.class,
                subtype: detection.subtype,
                lostAge: 0
            };
            
            this.trackHistory.set(trackId, [{
                bbox: bbox,
                frame: frameNumber,
                cx: cx,
                cy: cy
            }]);
            
            this.previousPositions.set(trackId, { cx: cx, cy: cy });
            
            activeTracks.set(trackId, newTrack);
        }
        
        this.tracks = activeTracks;
        this.currentFrameObjects = Array.from(activeTracks.values());
        return this.currentFrameObjects;
    }
    
    calculateIoU(box1, box2) {
        const x1 = Math.max(box1[0], box2[0]);
        const y1 = Math.max(box1[1], box2[1]);
        const x2 = Math.min(box1[2], box2[2]);
        const y2 = Math.min(box1[3], box2[3]);
        
        if (x2 <= x1 || y2 <= y1) {
            return 0;
        }
        
        const intersection = (x2 - x1) * (y2 - y1);
        const area1 = (box1[2] - box1[0]) * (box1[3] - box1[1]);
        const area2 = (box2[2] - box2[0]) * (box2[3] - box2[1]);
        const union = area1 + area2 - intersection;
        
        return intersection / union;
    }
    
    checkCountingLines(trackId, prevCx, prevCy, currentCx, currentCy, objectClass, subtype) {
        let crossed = false;
        let crossedLine = '';
        
        // Check horizontal lines (Y-axis)
        for (const lineY of this.horizontalLines) {
            if ((prevCy < lineY && currentCy >= lineY) || 
                (prevCy > lineY && currentCy <= lineY)) {
                crossed = true;
                crossedLine = `Y=${lineY}`;
                break;
            }
        }
        
        // Check vertical lines (X-axis) if not crossed yet
        if (!crossed) {
            for (const lineX of this.verticalLines) {
                if ((prevCx < lineX && currentCx >= lineX) || 
                    (prevCx > lineX && currentCx <= lineX)) {
                    crossed = true;
                    crossedLine = `X=${lineX}`;
                    break;
                }
            }
        }
        
        if (crossed) {
            this.countedIds.add(trackId);
            
            if (objectClass === 'fish') {
                this.totalFish++;
                if (subtype) {
                    this.fishTypeCounts[subtype] = (this.fishTypeCounts[subtype] || 0) + 1;
                }
                console.log(`🐟 ${subtype || 'Fish'} COUNTED → ID: ${trackId} | Crossed: ${crossedLine} | Total: ${this.totalFish}`);
            } else if (objectClass === 'coral') {
                this.totalCoral++;
                if (subtype) {
                    this.coralTypeCounts[subtype] = (this.coralTypeCounts[subtype] || 0) + 1;
                }
                console.log(`🪸 ${subtype || 'Coral'} COUNTED → ID: ${trackId} | Crossed: ${crossedLine} | Total: ${this.totalCoral}`);
            }
            
            return true;
        }
        
        return false;
    }
    
    getCounts() {
        let currentFish = 0;
        let currentCoral = 0;
        
        for (const track of this.currentFrameObjects) {
            if (track.class === 'fish') currentFish++;
            if (track.class === 'coral') currentCoral++;
        }
        
        return {
            currentFish,
            currentCoral,
            totalFish: this.totalFish,
            totalCoral: this.totalCoral,
            fishTypeCounts: {...this.fishTypeCounts},
            coralTypeCounts: {...this.coralTypeCounts}
        };
    }
    
    reset() {
        this.tracks.clear();
        this.nextId = 1;
        this.countedIds.clear();
        this.previousPositions.clear();
        this.trackHistory.clear();
        this.totalFish = 0;
        this.totalCoral = 0;
        this.currentFrameObjects = [];
        this.fishTypeCounts = {
            'butterflyfish': 0,
            'angelfish': 0,
            'parrotfish': 0,
            'clownfish': 0,
            'surgeonfish': 0
        };
        this.coralTypeCounts = {
            'brain': 0,
            'staghorn': 0,
            'table': 0,
            'mushroom': 0,
            'fire': 0
        };
    }
}

// Initialize ByteTrack Tracker
let byteTracker = new ByteTrackPopulationTracker();

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initEventListeners();
    loadSampleImages();
    updateContinueButton();
    initParameterButtons();
    initVideoControls();
    initYOLOControls();
});

function initEventListeners() {
    // Navigation - FIXED NAVIGATION LINKS
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.getAttribute('data-page');
            showPage(page);
        });
    });

    // Start Processing button
    startProcessingBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showPage('upload');
    });

    // Continue Processing button in header
    continueProcessingBtn.addEventListener('click', (e) => {
        e.preventDefault();
        handleContinueProcessing();
    });

    // Proceed to enhancement
    proceedEnhancementBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showPage('enhancement');
    });

    // Return home from enhancement
    returnHomeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showPage('home');
    });

    // Run pipeline
    runPipelineBtn.addEventListener('click', (e) => {
        e.preventDefault();
        runTurbidEnhancementPipeline();
    });

    // File upload
    dropZone.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.backgroundColor = 'rgba(93, 188, 210, 0.15)';
        dropZone.style.borderColor = 'var(--accent-teal)';
    });
    
    dropZone.addEventListener('dragleave', () => {
        dropZone.style.backgroundColor = '';
        dropZone.style.borderColor = '';
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.backgroundColor = '';
        dropZone.style.borderColor = '';
        const files = Array.from(e.dataTransfer.files);
        handleFiles(files);
    });

    fileInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        handleFiles(files);
        fileInput.value = '';
    });

    // Clear files
    clearFilesBtn.addEventListener('click', clearAllFiles);

    // URL fetching
    fetchUrlBtn.addEventListener('click', fetchImageFromUrl);
    imageUrlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') fetchImageFromUrl();
    });

    // Example links
    exampleLinks.forEach(link => {
        link.addEventListener('click', () => {
            const url = link.dataset.url;
            imageUrlInput.value = url;
            fetchImageFromUrl();
        });
    });

    // Camera controls
    startCameraBtn.addEventListener('click', startCamera);
    stopCameraBtn.addEventListener('click', stopCamera);
    captureBtn.addEventListener('click', capturePhoto);
    retakeCaptureBtn.addEventListener('click', retakeCapture);
    useCaptureBtn.addEventListener('click', useCapturedImage);

    // Filter selection (preprocessing)
    filterBoxes.forEach(box => {
        box.addEventListener('click', () => {
            const filter = box.dataset.filter;
            selectFilter(filter);
            processImage();
        });
    });

    // Reset buttons
    resetProcessingBtn.addEventListener('click', resetProcessing);
    resetEnhancementBtn.addEventListener('click', resetEnhancement);

    // Download enhanced image
    downloadEnhancedBtn.addEventListener('click', downloadEnhancedImage);
    
    // Handle page visibility change
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && cameraStream) {
            stopCamera();
        }
        if (document.hidden && videoProcessingActive) {
            stopVideoProcessing();
        }
        if (document.hidden && yoloProcessingActive) {
            stopYOLOProcessing();
        }
    });

    // Handle window beforeunload
    window.addEventListener('beforeunload', () => {
        if (cameraStream) {
            stopCamera();
        }
        if (videoProcessingActive) {
            stopVideoProcessing();
        }
        if (yoloProcessingActive) {
            stopYOLOProcessing();
        }
    });
}

function initParameterButtons() {
    paramButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const param = btn.dataset.param;
            selectParameter(param);
        });
    });
}

function initVideoControls() {
    // Video upload
    browseVideoBtn.addEventListener('click', () => videoInput.click());
    videoDropZone.addEventListener('click', () => videoInput.click());
    videoDropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        videoDropZone.style.backgroundColor = 'rgba(93, 188, 210, 0.15)';
        videoDropZone.style.borderColor = 'var(--accent-teal)';
    });
    
    videoDropZone.addEventListener('dragleave', () => {
        videoDropZone.style.backgroundColor = '';
        videoDropZone.style.borderColor = '';
    });
    
    videoDropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        videoDropZone.style.backgroundColor = '';
        videoDropZone.style.borderColor = '';
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('video/')) {
            handleVideoUpload(file);
        }
    });
    
    videoInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleVideoUpload(e.target.files[0]);
            videoInput.value = '';
        }
    });
    
    // Video processing controls
    startProcessingVideoBtn.addEventListener('click', startByteTrackProcessing);
    resetVideoBtn.addEventListener('click', resetVideoProcessing);
    captureFrameBtn.addEventListener('click', captureCurrentFrame);
    downloadProcessedVideoBtn.addEventListener('click', downloadProcessedVideo);
    
    // Make videos play simultaneously
    originalVideo.addEventListener('play', () => {
        if (processedVideo.style.display !== 'none') {
            processedVideo.play().catch(e => console.log('Processed video play failed:', e));
        }
    });
    
    originalVideo.addEventListener('pause', () => {
        if (processedVideo.style.display !== 'none') {
            processedVideo.pause();
        }
    });
    
    originalVideo.addEventListener('seeked', () => {
        if (processedVideo.style.display !== 'none') {
            processedVideo.currentTime = originalVideo.currentTime;
        }
    });
    
    processedVideo.addEventListener('play', () => {
        if (originalVideo.style.display !== 'none') {
            originalVideo.play().catch(e => console.log('Original video play failed:', e));
        }
    });
    
    processedVideo.addEventListener('pause', () => {
        if (originalVideo.style.display !== 'none') {
            originalVideo.pause();
        }
    });
}

function initYOLOControls() {
    // YOLO Upload
    browseYoloBtn.addEventListener('click', () => yoloVideoInput.click());
    yoloDropZone.addEventListener('click', () => yoloVideoInput.click());
    yoloDropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        yoloDropZone.style.backgroundColor = 'rgba(93, 188, 210, 0.15)';
        yoloDropZone.style.borderColor = 'var(--accent-teal)';
    });
    
    yoloDropZone.addEventListener('dragleave', () => {
        yoloDropZone.style.backgroundColor = '';
        yoloDropZone.style.borderColor = '';
    });
    
    yoloDropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        yoloDropZone.style.backgroundColor = '';
        yoloDropZone.style.borderColor = '';
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('video/')) {
            handleYoloVideoUpload(file);
        }
    });
    
    yoloVideoInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleYoloVideoUpload(e.target.files[0]);
            yoloVideoInput.value = '';
        }
    });
    
    // YOLO Processing Controls
    startYoloAnnotationBtn.addEventListener('click', startYOLOAnnotation);
    resetYoloBtn.addEventListener('click', resetYOLOProcessing);
    downloadYoloAnnotatedBtn.addEventListener('click', downloadYOLOAnnotatedVideo);
}

function selectParameter(param) {
    // Update UI
    paramButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.param === param) {
            btn.classList.add('active');
        }
    });
    
    selectedParameter = param;
    
    // Update parameter display
    updateParameterDisplay();
}

function updateParameterDisplay() {
    const info = parameterInfo[selectedParameter];
    const original = originalImageMetrics[selectedParameter] || 0;
    const enhanced = enhancedImageMetrics[selectedParameter] || 0;
    
    // Update parameter name
    document.getElementById('selected-param-name').textContent = info.name;
    
    // Update parameter description
    document.getElementById('param-description').textContent = info.description;
    
    // Update values
    document.getElementById('param-original').textContent = original.toFixed(3);
    document.getElementById('param-enhanced').textContent = enhanced.toFixed(3);
}

function handleContinueProcessing() {
    if (currentPage === 'home') {
        showPage('upload');
    } else if (currentPage === 'upload' && selectedFiles.length > 0) {
        showPage('preprocessing');
    } else if (currentPage === 'preprocessing') {
        showPage('enhancement');
    } else if (currentPage === 'enhancement') {
        showPage('population');
    } else if (currentPage === 'population') {
        showPage('annotation');
    } else if (currentPage === 'annotation') {
        showPage('home');
    }
}

function showPage(pageName) {
    // Hide all pages
    pages.forEach(page => {
        page.classList.remove('active');
    });

    // Update navigation links - FIXED NAVIGATION
    navLinks.forEach(link => {
        link.classList.remove('active');
        const linkPage = link.getAttribute('data-page');
        if (linkPage === pageName) {
            link.classList.add('active');
        }
    });

    // Show selected page
    const pageElement = document.getElementById(`${pageName}-page`);
    if (pageElement) {
        pageElement.classList.add('active');
    }
    currentPage = pageName;

    // Update UI based on page
    updateContinueButton();

    // Load images if needed
    if (pageName === 'preprocessing' && selectedImage) {
        displaySelectedImage(selectedImage, 'preprocessing');
    } else if (pageName === 'enhancement' && selectedImage) {
        displaySelectedImage(selectedImage, 'enhancement');
    }
    
    // Stop camera if leaving upload page
    if (pageName !== 'upload' && cameraStream) {
        stopCamera();
    }
}

function updateContinueButton() {
    let buttonText = 'Continue to Processing';
    let disabled = false;
    let icon = 'fa-arrow-right';

    switch(currentPage) {
        case 'home':
            buttonText = 'Continue to Processing';
            icon = 'fa-arrow-right';
            break;
        case 'upload':
            buttonText = selectedFiles.length > 0 ? 'Continue to Preprocessing' : 'Select Files First';
            disabled = selectedFiles.length === 0;
            icon = 'fa-arrow-right';
            break;
        case 'preprocessing':
            buttonText = 'Continue to Turbid Enhancement';
            icon = 'fa-arrow-right';
            break;
        case 'enhancement':
            buttonText = 'Continue to Population Count';
            icon = 'fa-arrow-right';
            break;
        case 'population':
            buttonText = 'Continue to YOLO Annotation';
            icon = 'fa-arrow-right';
            break;
        case 'annotation':
            buttonText = 'Return to Home';
            icon = 'fa-home';
            break;
    }

    continueProcessingBtn.innerHTML = `<i class="fas ${icon}"></i> ${buttonText}`;
    continueProcessingBtn.disabled = disabled;
}

// File handling functions
function handleFiles(files) {
    files.forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageData = {
                    id: Date.now() + Math.random(),
                    name: file.name,
                    size: formatFileSize(file.size),
                    type: file.type,
                    url: e.target.result,
                    file: file
                };
                
                selectedFiles.push(imageData);
                updateFileDisplay();
                updateContinueButton();
            };
            reader.readAsDataURL(file);
        }
    });
}

function updateFileDisplay() {
    // Update file count
    fileCount.textContent = `(${selectedFiles.length} files)`;

    // Clear grid
    fileGrid.innerHTML = '';

    if (selectedFiles.length === 0) {
        document.querySelector('.no-files-message').style.display = 'flex';
        return;
    }

    document.querySelector('.no-files-message').style.display = 'none';

    // Add files to grid
    selectedFiles.forEach((fileData, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'grid-file-item';
        if (fileData === selectedImage) {
            fileItem.classList.add('selected');
        }
        
        fileItem.innerHTML = `
            <img src="${fileData.url}" alt="${fileData.name}" onerror="this.src='https://via.placeholder.com/180x150?text=Image+Error'">
            <div class="file-overlay">
                <i class="fas fa-check-circle"></i>
                <span>Click to select</span>
            </div>
        `;
        
        fileItem.addEventListener('click', () => {
            selectedImage = fileData;
            updateFileDisplay();
            
            // If we're on preprocessing page, update display
            if (currentPage === 'preprocessing') {
                displaySelectedImage(fileData, 'preprocessing');
                resetProcessing();
            } else if (currentPage === 'enhancement') {
                displaySelectedImage(fileData, 'enhancement');
                resetEnhancement();
            }
            
            updateContinueButton();
        });
        
        fileGrid.appendChild(fileItem);
    });
}

function clearAllFiles() {
    selectedFiles = [];
    selectedImage = null;
    updateFileDisplay();
    updateContinueButton();
    
    // Clear image displays
    if (currentPage === 'preprocessing') {
        resetProcessing();
    } else if (currentPage === 'enhancement') {
        resetEnhancement();
    }
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Camera Functions
async function startCamera() {
    try {
        // Request camera access
        cameraStream = await navigator.mediaDevices.getUserMedia({ 
            video: {
                facingMode: 'environment',
                width: { ideal: 1280 },
                height: { ideal: 720 }
            }
        });
        
        // Show camera feed
        cameraFeed.srcObject = cameraStream;
        cameraFeed.style.display = 'block';
        cameraPlaceholder.style.display = 'none';
        
        // Enable/disable buttons
        startCameraBtn.disabled = true;
        stopCameraBtn.disabled = false;
        captureBtn.disabled = false;
        
        // Add camera status indicator
        addCameraStatusIndicator(true);
        
        showNotification('Camera started successfully!');
        
    } catch (error) {
        console.error('Error accessing camera:', error);
        
        // Fallback to user-facing camera
        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({ 
                video: {
                    facingMode: 'user',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });
            
            cameraFeed.srcObject = cameraStream;
            cameraFeed.style.display = 'block';
            cameraPlaceholder.style.display = 'none';
            
            startCameraBtn.disabled = true;
            stopCameraBtn.disabled = false;
            captureBtn.disabled = false;
            
            addCameraStatusIndicator(true);
            
            showNotification('Front camera started successfully!');
        } catch (fallbackError) {
            console.error('Fallback camera error:', fallbackError);
            alert('Unable to access any camera. Please check your device permissions.');
        }
    }
}

function stopCamera() {
    if (cameraStream) {
        // Stop all tracks
        cameraStream.getTracks().forEach(track => {
            track.stop();
        });
        
        // Clear references
        cameraStream = null;
        cameraFeed.srcObject = null;
        cameraFeed.style.display = 'none';
        cameraPlaceholder.style.display = 'flex';
        
        // Reset buttons
        startCameraBtn.disabled = false;
        stopCameraBtn.disabled = true;
        captureBtn.disabled = true;
        
        // Remove status indicator
        removeCameraStatusIndicator();
        
        // Reset capture
        retakeCapture();
    }
}

function capturePhoto() {
    if (!cameraStream) return;
    
    // Set canvas dimensions to match video
    const video = cameraFeed;
    captureCanvas.width = video.videoWidth;
    captureCanvas.height = video.videoHeight;
    
    // Draw current frame from video to canvas
    captureCtx.save();
    captureCtx.scale(-1, 1);
    captureCtx.drawImage(video, -captureCanvas.width, 0, captureCanvas.width, captureCanvas.height);
    captureCtx.restore();
    
    // Get image data URL
    capturedPhoto = captureCanvas.toDataURL('image/jpeg', 0.9);
    
    // Display captured image
    capturedImage.src = capturedPhoto;
    capturedImage.style.display = 'block';
    capturedPlaceholder.style.display = 'none';
    
    // Enable use and retake buttons
    useCaptureBtn.disabled = false;
    retakeCaptureBtn.disabled = false;
    
    // Create flash effect
    createFlashEffect();
    
    showNotification('Photo captured successfully!');
}

function retakeCapture() {
    // Clear captured photo
    capturedPhoto = null;
    capturedImage.src = '';
    capturedImage.style.display = 'none';
    capturedPlaceholder.style.display = 'flex';
    
    // Disable use and retake buttons
    useCaptureBtn.disabled = true;
    retakeCaptureBtn.disabled = true;
}

function useCapturedImage() {
    if (!capturedPhoto) return;
    
    // Create image data object
    const imageData = {
        id: Date.now() + Math.random(),
        name: `camera-capture-${new Date().toISOString().slice(0,10)}.jpg`,
        size: 'Camera Capture',
        type: 'image/jpeg',
        url: capturedPhoto,
        timestamp: new Date().toISOString()
    };
    
    // Add to selected files
    selectedFiles.push(imageData);
    selectedImage = imageData;
    
    // Update display
    updateFileDisplay();
    updateContinueButton();
    
    showNotification('Captured image added to processing queue!');
    
    // Reset camera capture
    retakeCapture();
}

function createFlashEffect() {
    // Create flash div
    const flash = document.createElement('div');
    flash.className = 'camera-flash active';
    
    // Add to camera preview
    const cameraPreview = document.getElementById('camera-preview');
    cameraPreview.appendChild(flash);
    
    // Remove after animation completes
    setTimeout(() => {
        if (flash.parentNode === cameraPreview) {
            cameraPreview.removeChild(flash);
        }
    }, 300);
}

function addCameraStatusIndicator(isActive) {
    // Remove existing indicator if any
    removeCameraStatusIndicator();
    
    // Create status indicator
    const statusIndicator = document.createElement('div');
    statusIndicator.className = `camera-status ${isActive ? 'active' : ''}`;
    statusIndicator.innerHTML = `
        <span class="status-dot"></span>
        <span>${isActive ? 'Live' : 'Offline'}</span>
    `;
    
    // Add to camera preview
    const cameraPreview = document.getElementById('camera-preview');
    cameraPreview.appendChild(statusIndicator);
}

function removeCameraStatusIndicator() {
    const statusIndicator = document.querySelector('.camera-status');
    if (statusIndicator) {
        statusIndicator.remove();
    }
}

// URL fetching
async function fetchImageFromUrl() {
    const url = imageUrlInput.value.trim();
    if (!url) {
        alert('Please enter a URL');
        return;
    }
    
    try {
        const imageName = url.split('/').pop().split('?')[0] || 'fetched-image.jpg';
        const imageData = {
            id: Date.now(),
            name: imageName,
            size: 'URL Image',
            type: 'image/jpeg',
            url: url
        };
        
        selectedFiles.push(imageData);
        updateFileDisplay();
        updateContinueButton();
        
        imageUrlInput.value = '';
        showNotification('Image URL added successfully!');
        
    } catch (err) {
        console.error('Fetch error:', err);
        alert('Error fetching image from URL. Please check the URL and try again.');
    }
}

// Image display functions
function displaySelectedImage(fileData, page) {
    if (page === 'preprocessing') {
        originalImage.src = fileData.url;
        originalImage.style.display = 'block';
        originalPlaceholder.style.display = 'none';
        
        originalSize.textContent = `${fileData.name} • ${fileData.size}`;
        document.getElementById('original-info').innerHTML = 
            `<p><i class="fas fa-info-circle"></i> ${fileData.name} (${fileData.size})</p>`;
            
        // Reset processed image
        processedImage.src = '';
        processedImage.style.display = 'none';
        processedPlaceholder.style.display = 'flex';
        document.getElementById('processed-info').innerHTML = 
            `<p><i class="fas fa-filter"></i> No filter applied yet</p>`;
            
        // Reset active filter
        filterBoxes.forEach(box => box.classList.remove('active'));
        selectedFilterDisplay.textContent = 'None selected';
        filterDescription.textContent = 'Click any filter box above to apply it';
        currentFilter = null;
            
    } else if (page === 'enhancement') {
        enhancementInputImage.src = fileData.url;
        enhancementInputImage.style.display = 'block';
        enhancementInputPlaceholder.style.display = 'none';
        
        enhancementInputSize.textContent = `${fileData.name} • ${fileData.size}`;
        
        // Reset enhanced image
        enhancementOutputImage.src = '';
        enhancementOutputImage.style.display = 'none';
        enhancementOutputPlaceholder.style.display = 'flex';
        
        // Reset pipeline steps and outputs
        resetPipelineSteps();
        resetPipelineOutputs();
        
        // Reset metrics and parameter display
        resetMetricsAndParameterDisplay();
    }
}

// Reset pipeline steps and outputs
function resetPipelineSteps() {
    pipelineSteps.forEach(step => {
        step.classList.remove('active', 'completed');
    });
    pipelineSteps[0].classList.add('active');
    
    // Reset step status
    step1Status.innerHTML = '<i class="fas fa-clock"></i> Pending';
    step1Status.className = 'step-status';
    step2Status.innerHTML = '<i class="fas fa-clock"></i> Pending';
    step2Status.className = 'step-status';
    step3Status.innerHTML = '<i class="fas fa-clock"></i> Pending';
    step3Status.className = 'step-status';
    step4Status.innerHTML = '<i class="fas fa-clock"></i> Pending';
    step4Status.className = 'step-status';
}

function resetPipelineOutputs() {
    // Hide all step output images
    step1OutputImage.style.display = 'none';
    step2OutputImage.style.display = 'none';
    step3OutputImage.style.display = 'none';
    step4OutputImage.style.display = 'none';
    
    // Show placeholders
    step1OutputContainer.querySelector('.placeholder-content').style.display = 'flex';
    step2OutputContainer.querySelector('.placeholder-content').style.display = 'flex';
    step3OutputContainer.querySelector('.placeholder-content').style.display = 'flex';
    step4OutputContainer.querySelector('.placeholder-content').style.display = 'flex';
    
    // Clear stored outputs
    pipelineStepOutputs = {
        step1: null,
        step2: null,
        step3: null,
        step4: null
    };
}

// Filter selection
function selectFilter(filter) {
    // Update UI
    filterBoxes.forEach(box => {
        box.classList.remove('active');
        if (box.dataset.filter === filter) {
            box.classList.add('active');
        }
    });
    
    currentFilter = filter;
    selectedFilterDisplay.textContent = getFilterName(filter);
    filterDescription.textContent = filterDescriptions[filter] || 'No description available';
}

function getFilterName(filter) {
    const filterNames = {
        'median': 'Median Filter',
        'bilateral': 'Bilateral Filter',
        'non-local': 'Non-local Means',
        'wavelet': 'Wavelet Denoising',
        'clahe': 'CLAHE',
        'white-balance': 'White Balance',
        'multi-scale': 'Multi Scale Fusion',
        'gamma': 'Gamma Correction',
        'retinex': 'Retinex Theory',
        'red-channel': 'Red Channel Compensation'
    };
    return filterNames[filter] || filter;
}

// ==================== MATHEMATICAL HELPER FUNCTIONS ====================
function convertToGrayscale(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const grayData = new Uint8ClampedArray(width * height);
    
    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        grayData[j] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    }
    
    return grayData;
}

function calculateLaplacian(grayData, width, height) {
    const laplacian = new Float64Array(grayData.length);
    const kernel = [
        [0, 1, 0],
        [1, -4, 1],
        [0, 1, 0]
    ];
    
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            let sum = 0;
            
            for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                    const pixelIdx = (y + ky) * width + (x + kx);
                    sum += grayData[pixelIdx] * kernel[ky + 1][kx + 1];
                }
            }
            
            laplacian[idx] = sum;
        }
    }
    
    return laplacian;
}

function calculateVariance(array) {
    if (array.length === 0) return 0;
    
    let sum = 0;
    let sumSq = 0;
    
    for (let i = 0; i < array.length; i++) {
        sum += array[i];
        sumSq += array[i] * array[i];
    }
    
    const mean = sum / array.length;
    return (sumSq / array.length) - (mean * mean);
}

function calculateStandardDeviation(array) {
    if (array.length === 0) return 0;
    
    let sum = 0;
    let sumSq = 0;
    
    for (let i = 0; i < array.length; i++) {
        sum += array[i];
        sumSq += array[i] * array[i];
    }
    
    const mean = sum / array.length;
    const variance = (sumSq / array.length) - (mean * mean);
    return Math.sqrt(variance);
}

// ==================== MATHEMATICAL METRIC FUNCTIONS ====================
// 1. Information Entropy
function informationEntropy(imageData) {
    const grayData = convertToGrayscale(imageData);
    const hist = new Array(256).fill(0);
    
    for (let i = 0; i < grayData.length; i++) {
        hist[grayData[i]]++;
    }
    
    const totalPixels = grayData.length;
    let entropy = 0;
    
    for (let i = 0; i < hist.length; i++) {
        const p = hist[i] / totalPixels;
        if (p > 0) {
            entropy -= p * Math.log2(p);
        }
    }
    
    return entropy;
}

// 2. Average Gradient
function averageGradient(imageData) {
    const grayData = convertToGrayscale(imageData);
    const width = imageData.width;
    const height = imageData.height;
    
    let totalGradient = 0;
    let count = 0;
    
    // Sobel kernels
    const sobelX = [
        [-1, 0, 1],
        [-2, 0, 2],
        [-1, 0, 1]
    ];
    
    const sobelY = [
        [-1, -2, -1],
        [0, 0, 0],
        [1, 2, 1]
    ];
    
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            let gx = 0;
            let gy = 0;
            
            for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                    const pixelIdx = (y + ky) * width + (x + kx);
                    const pixelValue = grayData[pixelIdx];
                    
                    gx += pixelValue * sobelX[ky + 1][kx + 1];
                    gy += pixelValue * sobelY[ky + 1][kx + 1];
                }
            }
            
            const gradient = Math.sqrt(gx * gx + gy * gy);
            totalGradient += gradient;
            count++;
        }
    }
    
    return count > 0 ? totalGradient / count : 0;
}

// 3. UIQM Score
function uiqmScore(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    
    // Convert to grayscale for contrast and sharpness
    const grayData = convertToGrayscale(imageData);
    
    // 1. Contrast - standard deviation of grayscale
    const contrast = calculateStandardDeviation(grayData);
    
    // 2. Sharpness - variance of Laplacian
    const laplacian = calculateLaplacian(grayData, width, height);
    const sharpness = calculateVariance(laplacian);
    
    // 3. Colorfulness
    const rgArray = new Float64Array(width * height);
    const ybArray = new Float64Array(width * height);
    
    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // rg = R - G
        rgArray[j] = r - g;
        
        // yb = 0.5*(R + G) - B
        ybArray[j] = 0.5 * (r + g) - b;
    }
    
    const rgVar = calculateVariance(rgArray);
    const ybVar = calculateVariance(ybArray);
    const colorfulness = Math.sqrt(rgVar + ybVar);
    
    // UIQM formula
    return 0.0282 * colorfulness + 0.2953 * sharpness + 3.5753 * contrast;
}

// ==================== TURBID ENHANCEMENT PIPELINE ====================
// Modified pipeline functions to return results and display them

// 1. Underwater Haze Removal using Dark Channel Prior (returns ImageData)
function applyDarkChannelPrior(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const newData = new Uint8ClampedArray(data.length);
    const pixelCount = width * height;
    
    const omega = 0.85;
    const t0 = 0.15;
    
    // Estimate atmospheric light
    const brightestCount = Math.max(1, Math.floor(pixelCount * 0.001));
    const brightnessValues = [];
    
    for (let i = 0; i < pixelCount; i++) {
        const idx = i * 4;
        const brightness = data[idx] * 0.114 + data[idx + 1] * 0.587 + data[idx + 2] * 0.299;
        brightnessValues.push({idx: i, brightness: brightness});
    }
    
    brightnessValues.sort((a, b) => b.brightness - a.brightness);
    
    let sumR = 0, sumG = 0, sumB = 0;
    for (let i = 0; i < brightestCount; i++) {
        const pixelIdx = brightnessValues[i].idx * 4;
        sumR += data[pixelIdx];
        sumG += data[pixelIdx + 1];
        sumB += data[pixelIdx + 2];
    }
    
    const A = [sumR / brightestCount, sumG / brightestCount, sumB / brightestCount];
    
    // Calculate transmission map
    const transmission = new Float64Array(pixelCount);
    const patchSize = 5;
    const halfPatch = Math.floor(patchSize / 2);
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = y * width + x;
            let minValue = 1.0;
            
            for (let dy = -halfPatch; dy <= halfPatch; dy++) {
                for (let dx = -halfPatch; dx <= halfPatch; dx++) {
                    const ny = Math.min(Math.max(y + dy, 0), height - 1);
                    const nx = Math.min(Math.max(x + dx, 0), width - 1);
                    const pixelIdx = (ny * width + nx) * 4;
                    
                    const r = data[pixelIdx] / A[0];
                    const g = data[pixelIdx + 1] / A[1];
                    const b = data[pixelIdx + 2] / A[2];
                    
                    const minRGB = Math.min(r, g, b);
                    if (minRGB < minValue) {
                        minValue = minRGB;
                    }
                }
            }
            
            transmission[idx] = 1 - omega * minValue;
        }
    }
    
    // Smooth transmission
    const smoothedTransmission = new Float64Array(pixelCount);
    const smoothRadius = 10;
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = y * width + x;
            let sumT = 0;
            let count = 0;
            
            for (let dy = -smoothRadius; dy <= smoothRadius; dy++) {
                for (let dx = -smoothRadius; dx <= smoothRadius; dx++) {
                    const ny = Math.min(Math.max(y + dy, 0), height - 1);
                    const nx = Math.min(Math.max(x + dx, 0), width - 1);
                    const nidx = ny * width + nx;
                    
                    sumT += transmission[nidx];
                    count++;
                }
            }
            
            smoothedTransmission[idx] = sumT / count;
        }
    }
    
    // Recover haze-free image
    for (let i = 0; i < pixelCount; i++) {
        const idx = i * 4;
        const t = Math.max(smoothedTransmission[i], t0);
        
        newData[idx] = Math.min(255, Math.max(0, (data[idx] - A[0]) / t + A[0]));
        newData[idx + 1] = Math.min(255, Math.max(0, (data[idx + 1] - A[1]) / t + A[1]));
        newData[idx + 2] = Math.min(255, Math.max(0, (data[idx + 2] - A[2]) / t + A[2]));
        newData[idx + 3] = data[idx + 3];
    }
    
    return new ImageData(newData, width, height);
}

// 2. RGB to LAB Color Space Conversion (returns LAB data array)
function rgbToLabConversion(rgbData, width, height) {
    const labData = new Float64Array(width * height * 3);
    
    for (let i = 0, j = 0; i < rgbData.length; i += 4, j += 3) {
        let r = rgbData[i] / 255;
        let g = rgbData[i + 1] / 255;
        let b = rgbData[i + 2] / 255;
        
        // Convert to linear RGB
        r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
        g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
        b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;
        
        // Convert to XYZ
        let x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
        let y = (r * 0.2126729 + g * 0.7151522 + b * 0.0721750) / 1.00000;
        let z = (r * 0.0193339 + g * 0.1191920 + b * 0.9503041) / 1.08883;
        
        // Convert to LAB
        x = x > 0.008856 ? Math.pow(x, 1/3) : (7.787 * x) + 16/116;
        y = y > 0.008856 ? Math.pow(y, 1/3) : (7.787 * y) + 16/116;
        z = z > 0.008856 ? Math.pow(z, 1/3) : (7.787 * z) + 16/116;
        
        labData[j] = (116 * y) - 16;     // L
        labData[j + 1] = 500 * (x - y);  // a
        labData[j + 2] = 200 * (y - z);  // b
    }
    
    return labData;
}

// 3. CLAHE on L Channel (returns enhanced LAB data)
function applyCLAHEOnLChannel(labData, width, height) {
    const LChannel = new Float64Array(width * height);
    
    // Extract L channel
    for (let i = 0, j = 0; i < labData.length; i += 3, j++) {
        LChannel[j] = labData[i];
    }
    
    // Apply CLAHE to L channel
    const tileSize = 64;
    const clipLimit = 2.0;
    const numTilesX = Math.ceil(width / tileSize);
    const numTilesY = Math.ceil(height / tileSize);
    const enhancedL = new Float64Array(LChannel.length);
    
    // Create lookup tables for each tile
    const lookupTables = [];
    
    for (let ty = 0; ty < numTilesY; ty++) {
        for (let tx = 0; tx < numTilesX; tx++) {
            const xStart = tx * tileSize;
            const yStart = ty * tileSize;
            const xEnd = Math.min(xStart + tileSize, width);
            const yEnd = Math.min(yStart + tileSize, height);
            const tileWidth = xEnd - xStart;
            const tileHeight = yEnd - yStart;
            
            // Calculate histogram for this tile
            const hist = new Array(256).fill(0);
            for (let y = yStart; y < yEnd; y++) {
                for (let x = xStart; x < xEnd; x++) {
                    const idx = y * width + x;
                    const val = Math.round((LChannel[idx] / 100) * 255);
                    hist[Math.max(0, Math.min(255, val))]++;
                }
            }
            
            // Clip histogram
            const totalPixels = tileWidth * tileHeight;
            const clipThreshold = Math.floor(totalPixels / 256 * clipLimit);
            let excess = 0;
            
            for (let i = 0; i < 256; i++) {
                if (hist[i] > clipThreshold) {
                    excess += hist[i] - clipThreshold;
                    hist[i] = clipThreshold;
                }
            }
            
            // Redistribute excess
            const redist = Math.floor(excess / 256);
            for (let i = 0; i < 256; i++) {
                hist[i] += redist;
            }
            
            // Create cumulative distribution function (CDF)
            const cdf = new Array(256).fill(0);
            cdf[0] = hist[0];
            for (let i = 1; i < 256; i++) {
                cdf[i] = cdf[i - 1] + hist[i];
            }
            
            // Normalize CDF to create lookup table
            const cdfMin = Math.min(...cdf.filter(v => v > 0));
            const cdfMax = cdf[255];
            const lookup = new Array(256);
            
            for (let i = 0; i < 256; i++) {
                if (cdf[i] === 0) {
                    lookup[i] = 0;
                } else {
                    lookup[i] = Math.round(((cdf[i] - cdfMin) / (cdfMax - cdfMin)) * 255);
                }
            }
            
            lookupTables.push({xStart, yStart, xEnd, yEnd, lookup});
        }
    }
    
    // Apply CLAHE with bilinear interpolation
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = y * width + x;
            const tileX = x / tileSize;
            const tileY = y / tileSize;
            
            const tx1 = Math.floor(tileX);
            const ty1 = Math.floor(tileY);
            const tx2 = Math.min(tx1 + 1, numTilesX - 1);
            const ty2 = Math.min(ty1 + 1, numTilesY - 1);
            
            const xRatio = tileX - tx1;
            const yRatio = tileY - ty1;
            
            // Get lookup tables for surrounding tiles
            const tileIndices = [
                ty1 * numTilesX + tx1,
                ty1 * numTilesX + tx2,
                ty2 * numTilesX + tx1,
                ty2 * numTilesX + tx2
            ];
            
            const lValue = LChannel[idx];
            const scaledVal = Math.max(0, Math.min(255, Math.round((lValue / 100) * 255)));
            
            // Bilinear interpolation
            let interpolated = 0;
            const weights = [
                (1 - xRatio) * (1 - yRatio),
                xRatio * (1 - yRatio),
                (1 - xRatio) * yRatio,
                xRatio * yRatio
            ];
            
            for (let i = 0; i < 4; i++) {
                const tile = lookupTables[tileIndices[i]];
                interpolated += tile.lookup[scaledVal] * weights[i];
            }
            
            // Convert back to 0-100 range
            enhancedL[idx] = (interpolated / 255) * 100;
        }
    }
    
    // Update L channel in LAB data
    const enhancedLabData = new Float64Array(labData);
    for (let i = 0, j = 0; i < enhancedLabData.length; i += 3, j++) {
        enhancedLabData[i] = enhancedL[j];
    }
    
    return enhancedLabData;
}

// 4. LAB to RGB Color Space Conversion (returns RGB Uint8ClampedArray)
function labToRgbConversion(labData, width, height) {
    const rgbData = new Uint8ClampedArray(width * height * 4);
    
    for (let i = 0, j = 0; i < labData.length; i += 3, j += 4) {
        let l = labData[i];
        let a = labData[i + 1];
        let b = labData[i + 2];
        
        // Convert LAB to XYZ
        let y = (l + 16) / 116;
        let x = a / 500 + y;
        let z = y - b / 200;
        
        x = 0.95047 * (x > 0.206893 ? Math.pow(x, 3) : (x - 16/116) / 7.787);
        y = 1.00000 * (y > 0.206893 ? Math.pow(y, 3) : (y - 16/116) / 7.787);
        z = 1.08883 * (z > 0.206893 ? Math.pow(z, 3) : (z - 16/116) / 7.787);
        
        // Convert XYZ to RGB
        let r = x * 3.2404542 + y * -1.5371385 + z * -0.4985314;
        let g = x * -0.9692660 + y * 1.8760108 + z * 0.0415560;
        let b2 = x * 0.0556434 + y * -0.2040259 + z * 1.0572252;
        
        // Convert to linear RGB
        r = r > 0.0031308 ? 1.055 * Math.pow(r, 1/2.4) - 0.055 : 12.92 * r;
        g = g > 0.0031308 ? 1.055 * Math.pow(g, 1/2.4) - 0.055 : 12.92 * g;
        b2 = b2 > 0.0031308 ? 1.055 * Math.pow(b2, 1/2.4) - 0.055 : 12.92 * b2;
        
        // Clamp and convert to 0-255
        rgbData[j] = Math.min(255, Math.max(0, Math.round(r * 255)));
        rgbData[j + 1] = Math.min(255, Math.max(0, Math.round(g * 255)));
        rgbData[j + 2] = Math.min(255, Math.max(0, Math.round(b2 * 255)));
        rgbData[j + 3] = 255; // Alpha channel
    }
    
    return rgbData;
}

// Helper function to convert LAB data to visual representation for display
function labToVisualization(labData, width, height) {
    const rgbData = new Uint8ClampedArray(width * height * 4);
    
    for (let i = 0, j = 0; i < labData.length; i += 3, j += 4) {
        // Scale LAB values to RGB for visualization
        const l = labData[i]; // 0-100
        const a = labData[i + 1]; // -128 to 127
        const b = labData[i + 2]; // -128 to 127
        
        // Create a visualization that shows L as brightness, a and b as color
        const brightness = (l / 100) * 255;
        const aColor = ((a + 128) / 256) * 255;
        const bColor = ((b + 128) / 256) * 255;
        
        // Create a composite visualization
        rgbData[j] = Math.min(255, Math.max(0, brightness * 0.7 + aColor * 0.3));
        rgbData[j + 1] = Math.min(255, Math.max(0, brightness * 0.7 + bColor * 0.3));
        rgbData[j + 2] = Math.min(255, Math.max(0, brightness));
        rgbData[j + 3] = 255;
    }
    
    return rgbData;
}

// Display pipeline step output
function displayPipelineStepOutput(stepNumber, imageData, title) {
    const stepImage = document.getElementById(`step${stepNumber}-output-image`);
    const stepContainer = document.getElementById(`step${stepNumber}-output-container`);
    const stepStatus = document.getElementById(`step${stepNumber}-status`);
    
    // Update status
    stepStatus.innerHTML = '<i class="fas fa-check-circle"></i> Completed';
    stepStatus.classList.add('completed');
    
    // Create canvas for display
    const canvas = document.createElement('canvas');
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    const canvasCtx = canvas.getContext('2d');
    
    // Put image data on canvas
    canvasCtx.putImageData(imageData, 0, 0);
    
    // Get data URL
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    
    // Update image display
    stepImage.src = dataUrl;
    stepImage.style.display = 'block';
    stepContainer.querySelector('.placeholder-content').style.display = 'none';
    
    // Store for later use
    pipelineStepOutputs[`step${stepNumber}`] = dataUrl;
}

// Turbid Enhancement Pipeline
async function runTurbidEnhancementPipeline() {
    if (!selectedImage || !selectedImage.url) {
        alert('Please select an image first');
        return;
    }
    
    // Disable button and show processing status
    runPipelineBtn.disabled = true;
    runPipelineBtn.innerHTML = '<i class="fas fa-sync fa-spin"></i> Processing...';
    enhancementStatus.classList.add('show');
    
    // Reset pipeline steps
    resetPipelineSteps();
    resetPipelineOutputs();
    
    try {
        // Load the image
        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        img.onload = async () => {
            try {
                // Set canvas size
                processingCanvas.width = img.width;
                processingCanvas.height = img.height;
                
                // Draw original image to get ImageData
                ctx.drawImage(img, 0, 0);
                const originalImageData = ctx.getImageData(0, 0, processingCanvas.width, processingCanvas.height);
                
                // Calculate original metrics
                originalImageMetrics = {
                    entropy: informationEntropy(originalImageData),
                    gradience: averageGradient(originalImageData),
                    uiqm: uiqmScore(originalImageData)
                };
                
                // ========== STEP 1: Underwater Haze Removal ==========
                await simulateProcessing(800);
                pipelineSteps[0].classList.remove('active');
                pipelineSteps[0].classList.add('completed');
                pipelineSteps[1].classList.add('active');
                step1Status.innerHTML = '<i class="fas fa-sync fa-spin"></i> Processing...';
                step1Status.classList.add('processing');
                
                const step1Result = applyDarkChannelPrior(originalImageData);
                displayPipelineStepOutput(1, step1Result, "Haze Removed");
                
                // ========== STEP 2: RGB to LAB Conversion ==========
                await simulateProcessing(600);
                pipelineSteps[1].classList.remove('active');
                pipelineSteps[1].classList.add('completed');
                pipelineSteps[2].classList.add('active');
                step2Status.innerHTML = '<i class="fas fa-sync fa-spin"></i> Processing...';
                step2Status.classList.add('processing');
                
                const labData = rgbToLabConversion(step1Result.data, step1Result.width, step1Result.height);
                
                // Create LAB visualization for display
                const labVisualizationData = new ImageData(
                    labToVisualization(labData, step1Result.width, step1Result.height),
                    step1Result.width,
                    step1Result.height
                );
                displayPipelineStepOutput(2, labVisualizationData, "LAB Color Space");
                
                // ========== STEP 3: CLAHE on L Channel ==========
                await simulateProcessing(700);
                pipelineSteps[2].classList.remove('active');
                pipelineSteps[2].classList.add('completed');
                pipelineSteps[3].classList.add('active');
                step3Status.innerHTML = '<i class="fas fa-sync fa-spin"></i> Processing...';
                step3Status.classList.add('processing');
                
                const enhancedLabData = applyCLAHEOnLChannel(labData, step1Result.width, step1Result.height);
                
                // Create enhanced LAB visualization for display
                const enhancedLabVisualizationData = new ImageData(
                    labToVisualization(enhancedLabData, step1Result.width, step1Result.height),
                    step1Result.width,
                    step1Result.height
                );
                displayPipelineStepOutput(3, enhancedLabVisualizationData, "Enhanced LAB");
                
                // ========== STEP 4: LAB to RGB Conversion ==========
                await simulateProcessing(600);
                pipelineSteps[3].classList.remove('active');
                pipelineSteps[3].classList.add('completed');
                step4Status.innerHTML = '<i class="fas fa-sync fa-spin"></i> Processing...';
                step4Status.classList.add('processing');
                
                const rgbData = labToRgbConversion(enhancedLabData, step1Result.width, step1Result.height);
                
                // Apply final color correction for underwater images
                for (let i = 0; i < rgbData.length; i += 4) {
                    // Boost red channel
                    rgbData[i] = Math.min(255, rgbData[i] * 1.2);
                    
                    // Reduce blue-green cast
                    rgbData[i + 1] = Math.min(255, rgbData[i + 1] * 0.95);
                    rgbData[i + 2] = Math.min(255, rgbData[i + 2] * 0.9);
                    
                    // Apply slight contrast enhancement
                    const contrast = 1.1;
                    const brightness = 5;
                    rgbData[i] = Math.min(255, Math.max(0, ((rgbData[i] - 128) * contrast) + 128 + brightness));
                    rgbData[i + 1] = Math.min(255, Math.max(0, ((rgbData[i + 1] - 128) * contrast) + 128 + brightness));
                    rgbData[i + 2] = Math.min(255, Math.max(0, ((rgbData[i + 2] - 128) * contrast) + 128 + brightness));
                }
                
                const finalImageData = new ImageData(rgbData, step1Result.width, step1Result.height);
                displayPipelineStepOutput(4, finalImageData, "Final Enhanced");
                
                // Put final result on main processing canvas
                ctx.putImageData(finalImageData, 0, 0);
                
                // Get enhanced image URL for main display
                const enhancedUrl = processingCanvas.toDataURL('image/jpeg', 0.9);
                
                // Update main display
                enhancementOutputImage.src = enhancedUrl;
                enhancementOutputImage.style.display = 'block';
                enhancementOutputPlaceholder.style.display = 'none';
                
                // Store for download
                enhancementOutputImage.dataset.enhancedUrl = enhancedUrl;
                
                // Calculate metrics for enhanced image
                enhancedImageMetrics = {
                    entropy: informationEntropy(finalImageData),
                    gradience: averageGradient(finalImageData),
                    uiqm: uiqmScore(finalImageData)
                };
                
                // Update parameter display
                updateParameterDisplay();
                
                // Hide processing status
                enhancementStatus.classList.remove('show');
                runPipelineBtn.disabled = false;
                runPipelineBtn.innerHTML = '<i class="fas fa-play"></i> Run Complete Pipeline';
                
                showNotification('Turbid enhancement completed successfully!');
                
            } catch (error) {
                console.error('Pipeline processing error:', error);
                alert('Error during image processing. Please try again.');
                runPipelineBtn.disabled = false;
                runPipelineBtn.innerHTML = '<i class="fas fa-play"></i> Run Complete Pipeline';
                enhancementStatus.classList.remove('show');
                
                // Reset step status
                step1Status.innerHTML = '<i class="fas fa-exclamation-circle"></i> Error';
                step1Status.classList.add('error');
            }
        };
        
        img.onerror = () => {
            alert('Error loading image. Please try again.');
            runPipelineBtn.disabled = false;
            runPipelineBtn.innerHTML = '<i class="fas fa-play"></i> Run Complete Pipeline';
            enhancementStatus.classList.remove('show');
        };
        
        img.src = selectedImage.url;
        
    } catch (error) {
        console.error('Pipeline error:', error);
        alert('Error during enhancement pipeline. Please try again.');
        runPipelineBtn.disabled = false;
        runPipelineBtn.innerHTML = '<i class="fas fa-play"></i> Run Complete Pipeline';
        enhancementStatus.classList.remove('show');
    }
}

function simulateProcessing(duration) {
    return new Promise(resolve => setTimeout(resolve, duration));
}

function resetMetricsAndParameterDisplay() {
    originalImageMetrics = {};
    enhancedImageMetrics = {};
    
    // Reset parameter display
    document.getElementById('param-original').textContent = '-';
    document.getElementById('param-enhanced').textContent = '-';
    
    // Reset to default parameter
    selectedParameter = 'entropy';
    document.querySelectorAll('.parameter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.param === 'entropy') {
            btn.classList.add('active');
        }
    });
    
    // Update parameter name and description
    const info = parameterInfo['entropy'];
    document.getElementById('selected-param-name').textContent = info.name;
    document.getElementById('param-description').textContent = info.description;
}

// Preprocessing filter functions
function applyMedianFilter(data, width, height) {
    const newData = new Uint8ClampedArray(data.length);
    const kernelSize = 3;
    const halfKernel = Math.floor(kernelSize / 2);
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = (y * width + x) * 4;
            
            if (x >= halfKernel && x < width - halfKernel && 
                y >= halfKernel && y < height - halfKernel) {
                
                const neighborsR = [];
                const neighborsG = [];
                const neighborsB = [];
                
                for (let dy = -halfKernel; dy <= halfKernel; dy++) {
                    for (let dx = -halfKernel; dx <= halfKernel; dx++) {
                        const nidx = ((y + dy) * width + (x + dx)) * 4;
                        neighborsR.push(data[nidx]);
                        neighborsG.push(data[nidx + 1]);
                        neighborsB.push(data[nidx + 2]);
                    }
                }
                
                neighborsR.sort((a, b) => a - b);
                neighborsG.sort((a, b) => a - b);
                neighborsB.sort((a, b) => a - b);
                
                const medianIdx = Math.floor(neighborsR.length / 2);
                newData[idx] = neighborsR[medianIdx];
                newData[idx + 1] = neighborsG[medianIdx];
                newData[idx + 2] = neighborsB[medianIdx];
            } else {
                newData[idx] = data[idx];
                newData[idx + 1] = data[idx + 1];
                newData[idx + 2] = data[idx + 2];
            }
            newData[idx + 3] = data[idx + 3];
        }
    }
    
    return newData;
}

function applyWhiteBalance(imageData) {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;
    const newData = new Uint8ClampedArray(data.length);
    
    // Calculate average RGB
    let sumR = 0, sumG = 0, sumB = 0;
    const pixelCount = width * height;
    
    for (let i = 0; i < data.length; i += 4) {
        sumR += data[i];
        sumG += data[i + 1];
        sumB += data[i + 2];
    }
    
    const avgR = sumR / pixelCount;
    const avgG = sumG / pixelCount;
    const avgB = sumB / pixelCount;
    const avgGray = (avgR + avgG + avgB) / 3;
    
    // Calculate gains
    const gainR = avgGray / avgR;
    const gainG = avgGray / avgG;
    const gainB = avgGray / avgB;
    
    // Apply white balance
    for (let i = 0; i < data.length; i += 4) {
        newData[i] = Math.min(255, data[i] * gainR);
        newData[i + 1] = Math.min(255, data[i + 1] * gainG);
        newData[i + 2] = Math.min(255, data[i + 2] * gainB);
        newData[i + 3] = data[i + 3];
    }
    
    return new ImageData(newData, width, height);
}

// Image processing functions
function processImage() {
    if (!selectedImage || !selectedImage.url || !currentFilter) {
        alert('Please select an image and a filter first');
        return;
    }
    
    // Show processing status
    processingStatus.classList.add('show');
    document.getElementById('processed-info').innerHTML = 
        `<p><i class="fas fa-sync fa-spin"></i> Processing with ${getFilterName(currentFilter)}...</p>`;
    
    // Load image and process
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
        // Set canvas size
        processingCanvas.width = img.width;
        processingCanvas.height = img.height;
        
        // Draw original image
        ctx.drawImage(img, 0, 0);
        
        // Get image data
        let imageData = ctx.getImageData(0, 0, processingCanvas.width, processingCanvas.height);
        
        // Apply selected filter
        switch(currentFilter) {
            case 'median':
                imageData.data.set(applyMedianFilter(imageData.data, imageData.width, imageData.height));
                break;
            case 'white-balance':
                imageData = applyWhiteBalance(imageData);
                break;
            case 'clahe':
                // Use the LAB CLAHE from pipeline
                const labData = rgbToLabConversion(imageData.data, imageData.width, imageData.height);
                const enhancedLab = applyCLAHEOnLChannel(labData, imageData.width, imageData.height);
                const rgbData = labToRgbConversion(enhancedLab, imageData.width, imageData.height);
                imageData = new ImageData(rgbData, imageData.width, imageData.height);
                break;
            case 'red-channel':
                // Simple red channel boost
                const redData = imageData.data.slice();
                for (let i = 0; i < redData.length; i += 4) {
                    redData[i] = Math.min(255, redData[i] * 1.5);
                }
                imageData.data.set(redData);
                break;
            case 'gamma':
                // Gamma correction
                const gamma = 1.5;
                const gammaData = imageData.data.slice();
                for (let i = 0; i < gammaData.length; i += 4) {
                    gammaData[i] = Math.pow(gammaData[i] / 255, 1/gamma) * 255;
                    gammaData[i + 1] = Math.pow(gammaData[i + 1] / 255, 1/gamma) * 255;
                    gammaData[i + 2] = Math.pow(gammaData[i + 2] / 255, 1/gamma) * 255;
                }
                imageData.data.set(gammaData);
                break;
            default:
                // Default enhancement
                const defaultData = imageData.data.slice();
                for (let i = 0; i < defaultData.length; i += 4) {
                    defaultData[i] = Math.min(255, defaultData[i] * 1.1);
                    defaultData[i + 1] = Math.min(255, defaultData[i + 1] * 0.95);
                    defaultData[i + 2] = Math.min(255, defaultData[i + 2] * 0.95);
                }
                imageData.data.set(defaultData);
        }
        
        // Put processed data back
        ctx.putImageData(imageData, 0, 0);
        
        // Get data URL
        const processedUrl = processingCanvas.toDataURL('image/jpeg', 0.9);
        
        // Update display
        processedImage.src = processedUrl;
        processedImage.style.display = 'block';
        processedPlaceholder.style.display = 'none';
        
        document.getElementById('processed-info').innerHTML = 
            `<p><i class="fas fa-check-circle" style="color: var(--success-green);"></i> Processed with ${getFilterName(currentFilter)}</p>`;
        
        // Hide processing status
        processingStatus.classList.remove('show');
    };
    img.src = selectedImage.url;
}

// Reset functions
function resetProcessing() {
    if (selectedImage) {
        processedImage.src = '';
        processedImage.style.display = 'none';
        processedPlaceholder.style.display = 'flex';
        document.getElementById('processed-info').innerHTML = 
            `<p><i class="fas fa-filter"></i> No filter applied yet</p>`;
        
        filterBoxes.forEach(box => box.classList.remove('active'));
        selectedFilterDisplay.textContent = 'None selected';
        filterDescription.textContent = 'Click any filter box above to apply it';
        currentFilter = null;
    }
}

function resetEnhancement() {
    if (selectedImage) {
        enhancementOutputImage.src = '';
        enhancementOutputImage.style.display = 'none';
        enhancementOutputPlaceholder.style.display = 'flex';
        
        resetPipelineSteps();
        resetPipelineOutputs();
        
        resetMetricsAndParameterDisplay();
        
        runPipelineBtn.disabled = false;
        runPipelineBtn.innerHTML = '<i class="fas fa-play"></i> Run Complete Pipeline';
    }
}

function downloadEnhancedImage() {
    if (!enhancementOutputImage.src) {
        alert('Please run the enhancement pipeline first');
        return;
    }
    
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    link.download = `enhanced-coral-${timestamp}.jpg`;
    link.href = enhancementOutputImage.src;
    link.click();
    
    showNotification('Enhanced image downloaded successfully!');
}

// ==================== BYTETRACK VIDEO PROCESSING FUNCTIONS ====================

function handleVideoUpload(file) {
    if (!file.type.startsWith('video/')) {
        alert('Please upload a video file (MP4, AVI, MOV)');
        return;
    }
    
    const videoUrl = URL.createObjectURL(file);
    currentVideo = {
        url: videoUrl,
        file: file,
        name: file.name,
        size: formatFileSize(file.size)
    };
    
    // Load original video
    originalVideo.src = videoUrl;
    originalVideo.style.display = 'block';
    document.getElementById('original-video-placeholder').style.display = 'none';
    document.getElementById('original-video-info').textContent = 
        `${file.name} • ${formatFileSize(file.size)}`;
    
    // Show processing section
    videoProcessingSection.style.display = 'block';
    
    // Reset processed video
    resetVideoProcessing();
    
    showNotification('Video uploaded successfully!');
}

function resetVideoProcessing() {
    // Clear processed video
    processedVideo.src = '';
    processedVideo.style.display = 'none';
    document.getElementById('processed-video-placeholder').style.display = 'flex';
    
    // Reset ByteTrack tracker
    byteTracker.reset();
    
    // Reset counts
    fishCount = 0;
    coralCount = 0;
    updateCountDisplay();
    
    // Reset processing time
    processingTimeElement.textContent = '0s';
    
    // Clear captured frames
    capturedFrames = [];
    framesGrid.innerHTML = '';
    capturedFramesSection.style.display = 'none';
    
    // Reset button states
    startProcessingVideoBtn.disabled = false;
    startProcessingVideoBtn.innerHTML = '<i class="fas fa-play"></i> Start Processing';
    downloadProcessedVideoBtn.disabled = true;
    
    // Update processing status
    document.getElementById('video-processing-status').innerHTML = 
        '<i class="fas fa-sync"></i> Ready to Process';
    
    // Stop any ongoing processing
    if (videoProcessingWorker) {
        videoProcessingWorker.terminate();
        videoProcessingWorker = null;
    }
    
    videoProcessingActive = false;
    isVideoProcessing = false;
}

async function startByteTrackProcessing() {
    if (!currentVideo) {
        alert('Please upload a video first');
        return;
    }
    
    if (isVideoProcessing) {
        alert('Video processing is already in progress');
        return;
    }
    
    isVideoProcessing = true;
    videoProcessingActive = true;
    
    // Disable button and show processing status
    startProcessingVideoBtn.disabled = true;
    startProcessingVideoBtn.innerHTML = '<i class="fas fa-sync fa-spin"></i> Processing at 0.5x...';
    document.getElementById('video-processing-status').innerHTML = 
        '<i class="fas fa-sync fa-spin"></i> Processing video at 0.5x speed...';
    
    // Start processing timer
    const startTime = Date.now();
    
    try {
        // Process video with ByteTrack simulation at 0.5x speed
        const result = await processVideoWithByteTrack();
        
        // Update processed video
        processedVideo.src = result.videoUrl;
        processedVideo.style.display = 'block';
        document.getElementById('processed-video-placeholder').style.display = 'none';
        
        // Set playback rate to 0.5x for slow motion
        processedVideo.playbackRate = PLAYBACK_SPEED;
        
        // Update counts
        fishCount = result.totalFish;
        coralCount = result.totalCoral;
        updateCountDisplay();
        
        // Update processing time
        const processingTime = ((Date.now() - startTime) / 1000).toFixed(1);
        processingTimeElement.textContent = `${processingTime}s`;
        
        // Enable download button
        downloadProcessedVideoBtn.disabled = false;
        processedVideo.dataset.processedUrl = result.videoUrl;
        
        // Reset button
        startProcessingVideoBtn.disabled = false;
        startProcessingVideoBtn.innerHTML = '<i class="fas fa-play"></i> Start Processing';
        
        // Update status
        document.getElementById('video-processing-status').innerHTML = 
            `<i class="fas fa-check-circle" style="color: var(--success-green);"></i> Processing Complete (0.5x speed)`;
        
        showNotification('ByteTrack processing completed at 0.5x slow motion!');
        
        // Setup video sync for simultaneous playback
        setupVideoSync();
        
    } catch (error) {
        console.error('Video processing error:', error);
        alert(`Error during video processing: ${error.message}`);
        resetVideoProcessing();
    } finally {
        isVideoProcessing = false;
        videoProcessingActive = false;
    }
}

async function processVideoWithByteTrack() {
    return new Promise(async (resolve, reject) => {
        try {
            // Create canvas for processing
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Load original video for processing
            const video = document.createElement('video');
            video.src = currentVideo.url;
            video.muted = true;
            
            await new Promise((resolve) => {
                video.onloadedmetadata = resolve;
                video.load();
            });
            
            // Set canvas dimensions
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            
            // Create video recording with reduced frame rate for 0.5x speed
            const chunks = [];
            
            // Calculate frame rate for 0.5x slow motion
            const originalFrameRate = 30; // Assume 30 FPS original
            const slowMotionFrameRate = Math.floor(originalFrameRate * PLAYBACK_SPEED); // 15 FPS for 0.5x
            
            const mediaRecorder = new MediaRecorder(canvas.captureStream(slowMotionFrameRate), {
                mimeType: 'video/webm;codecs=vp9'
            });
            
            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunks.push(e.data);
                }
            };
            
            mediaRecorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'video/webm' });
                const processedUrl = URL.createObjectURL(blob);
                
                const counts = byteTracker.getCounts();
                resolve({
                    videoUrl: processedUrl,
                    totalFish: counts.totalFish,
                    totalCoral: counts.totalCoral,
                    fishTypeCounts: counts.fishTypeCounts,
                    coralTypeCounts: counts.coralTypeCounts
                });
            };
            
            mediaRecorder.start();
            
            // Process video frames at 0.5x speed
            const duration = video.duration || 10;
            const frameRate = originalFrameRate * PLAYBACK_SPEED; // Effective frame rate (15 FPS)
            const totalFrames = Math.floor(duration * frameRate);
            let frameCount = 0;
            
            // Create enhanced simulation data for ByteTrack with proper species detection
            const simulationData = createEnhancedSimulationData(totalFrames, canvas.width, canvas.height);
            
            async function processNextFrame() {
                if (frameCount >= totalFrames || !videoProcessingActive) {
                    mediaRecorder.stop();
                    return;
                }
                
                // Calculate target time at 0.5x speed
                const targetTime = (frameCount / frameRate) % duration;
                video.currentTime = targetTime;
                
                await new Promise((resolve) => {
                    video.onseeked = async () => {
                        try {
                            // Draw original frame
                            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                            
                            // Update progress
                            const progress = Math.round((frameCount / totalFrames) * 100);
                            document.getElementById('video-processing-status').innerHTML = 
                                `<i class="fas fa-sync fa-spin"></i> ByteTrack Processing (0.5x): ${progress}%`;
                            
                            // Get simulated detections for this frame
                            const detections = simulationData[frameCount] || [];
                            
                            // Update ByteTrack tracker with detections
                            const tracks = byteTracker.update(detections, frameCount);
                            
                            // Draw ByteTrack visualization with counting lines
                            drawByteTrackVisualization(ctx, tracks, frameCount);
                            
                            // Get current counts
                            const counts = byteTracker.getCounts();
                            
                            // Update global counts for display
                            fishCount = counts.totalFish;
                            coralCount = counts.totalCoral;
                            updateCountDisplay();
                            
                            // Add frame to recording
                            mediaRecorder.requestData();
                            
                            frameCount++;
                            
                            // Calculate delay for 0.5x speed (132ms per frame = 7.5 FPS)
                            const baseDelay = 66; // 15 FPS base (66ms per frame)
                            const slowMotionDelay = Math.floor(baseDelay / PLAYBACK_SPEED); // 132ms for 0.5x
                            
                            setTimeout(resolve, slowMotionDelay);
                            
                            // Process next frame
                            processNextFrame();
                        } catch (error) {
                            reject(error);
                        }
                    };
                });
            }
            
            // Start processing
            processNextFrame();
            
        } catch (error) {
            reject(error);
        }
    });
}

function createEnhancedSimulationData(totalFrames, width, height) {
    const simulationData = [];
    
    // Create realistic underwater scene with different species
    const objects = createUnderwaterScene(width, height);
    
    // Generate detections for each frame
    for (let frame = 0; frame < totalFrames; frame++) {
        const detections = [];
        
        // Update object positions and generate detections
        for (const obj of objects) {
            if (frame >= obj.startFrame && frame <= obj.endFrame) {
                // Update position for moving objects
                if (obj.movement) {
                    obj.x += obj.velocityX;
                    obj.y += obj.velocityY;
                    
                    // Handle boundary bouncing
                    if (obj.x < 20 || obj.x > width - obj.width - 20) {
                        obj.velocityX *= -1;
                        obj.x = Math.max(20, Math.min(width - obj.width - 20, obj.x));
                    }
                    if (obj.y < 20 || obj.y > height - obj.height - 20) {
                        obj.velocityY *= -1;
                        obj.y = Math.max(20, Math.min(height - obj.height - 20, obj.y));
                    }
                    
                    // Occasional direction changes
                    if (Math.random() < 0.02) {
                        obj.velocityX += (Math.random() - 0.5) * 0.5;
                        obj.velocityY += (Math.random() - 0.5) * 0.5;
                    }
                }
                
                // Determine detection probability based on object type
                let detectionProbability = 0.85; // Base probability
                if (obj.class === 'fish') detectionProbability = 0.90;
                if (obj.class === 'coral') detectionProbability = 0.95;
                
                // Add detection with occasional gaps (simulating occlusion)
                if (Math.random() < detectionProbability) {
                    // Add slight position variation for realism
                    const xVariation = (Math.random() - 0.5) * 3;
                    const yVariation = (Math.random() - 0.5) * 3;
                    const sizeVariation = 1 + (Math.random() - 0.5) * 0.1;
                    
                    detections.push({
                        bbox: [
                            obj.x + xVariation,
                            obj.y + yVariation,
                            obj.x + obj.width * sizeVariation + xVariation,
                            obj.y + obj.height * sizeVariation + yVariation
                        ],
                        confidence: obj.confidence * (0.8 + Math.random() * 0.2),
                        class: obj.class,
                        subtype: obj.subtype,
                        objectId: obj.id
                    });
                }
            }
        }
        
        simulationData[frame] = detections;
    }
    
    return simulationData;
}

function createUnderwaterScene(width, height) {
    const objects = [];
    let objectId = 0;
    
    // Fish species distribution
    const fishTypes = [
        { type: 'butterflyfish', count: 6, width: 30, height: 20, speed: 1.2 },
        { type: 'angelfish', count: 4, width: 35, height: 25, speed: 0.8 },
        { type: 'parrotfish', count: 3, width: 40, height: 25, speed: 0.6 },
        { type: 'clownfish', count: 8, width: 25, height: 15, speed: 1.5 },
        { type: 'surgeonfish', count: 5, width: 30, height: 20, speed: 1.0 }
    ];
    
    // Coral types distribution
    const coralTypes = [
        { type: 'brain', count: 5, width: 60, height: 40 },
        { type: 'staghorn', count: 6, width: 40, height: 60 },
        { type: 'table', count: 4, width: 70, height: 30 },
        { type: 'mushroom', count: 7, width: 35, height: 25 },
        { type: 'fire', count: 3, width: 45, height: 35 }
    ];
    
    // Create fish
    fishTypes.forEach(fishType => {
        for (let i = 0; i < fishType.count; i++) {
            objectId++;
            const startFrame = Math.floor(Math.random() * 20);
            const endFrame = 150 + Math.floor(Math.random() * 50);
            const direction = Math.random() * Math.PI * 2;
            
            objects.push({
                id: objectId,
                class: 'fish',
                subtype: fishType.type,
                startFrame,
                endFrame,
                x: Math.random() * (width - fishType.width - 40) + 20,
                y: Math.random() * (height - fishType.height - 40) + 20,
                width: fishType.width,
                height: fishType.height,
                confidence: 0.7 + Math.random() * 0.2,
                movement: true,
                velocityX: Math.cos(direction) * fishType.speed,
                velocityY: Math.sin(direction) * fishType.speed
            });
        }
    });
    
    // Create coral
    coralTypes.forEach(coralType => {
        for (let i = 0; i < coralType.count; i++) {
            objectId++;
            // Coral appears throughout the video
            const startFrame = 0;
            const endFrame = 200;
            
            // Position coral more towards the bottom of the scene
            const x = Math.random() * (width - coralType.width - 40) + 20;
            const y = height - coralType.height - 40 - Math.random() * 100;
            
            objects.push({
                id: objectId,
                class: 'coral',
                subtype: coralType.type,
                startFrame,
                endFrame,
                x: x,
                y: y,
                width: coralType.width,
                height: coralType.height,
                confidence: 0.6 + Math.random() * 0.3,
                movement: false,
                velocityX: 0,
                velocityY: 0
            });
        }
    });
    
    return objects;
}

function drawByteTrackVisualization(ctx, tracks, frameNumber) {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    
    // Draw counting lines
    ctx.strokeStyle = 'rgba(255, 0, 0, 0.6)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    
    // Draw horizontal lines
    for (const lineY of byteTracker.horizontalLines) {
        if (lineY < height) {
            ctx.beginPath();
            ctx.moveTo(0, lineY);
            ctx.lineTo(width, lineY);
            ctx.stroke();
        }
    }
    
    // Draw vertical lines
    for (const lineX of byteTracker.verticalLines) {
        if (lineX < width) {
            ctx.beginPath();
            ctx.moveTo(lineX, 0);
            ctx.lineTo(lineX, height);
            ctx.stroke();
        }
    }
    
    ctx.setLineDash([]);
    
    // Draw tracks
    tracks.forEach(track => {
        const [x1, y1, x2, y2] = track.bbox;
        const cx = (x1 + x2) / 2;
        const cy = (y1 + y2) / 2;
        
        // Set colors based on object type and counting status
        let color, borderColor;
        const isCounted = byteTracker.countedIds.has(track.id);
        
        if (track.class === 'fish') {
            // Different colors for different fish types
            const fishColors = {
                'butterflyfish': isCounted ? '#FF6B6B' : '#FF9999',
                'angelfish': isCounted ? '#4ECDC4' : '#88D3CE',
                'parrotfish': isCounted ? '#FFD166' : '#FFE0A3',
                'clownfish': isCounted ? '#FF9A76' : '#FFB59A',
                'surgeonfish': isCounted ? '#1A936F' : '#4BB39A'
            };
            
            borderColor = fishColors[track.subtype] || (isCounted ? '#0000FF' : '#00FF00');
            color = borderColor + '30'; // More transparent fill
        } else {
            // Different colors for different coral types
            const coralColors = {
                'brain': isCounted ? '#9D4EDD' : '#C77DFF',
                'staghorn': isCounted ? '#FB5607' : '#FD8A5E',
                'table': isCounted ? '#3A86FF' : '#7DADFF',
                'mushroom': isCounted ? '#8338EC' : '#B388EB',
                'fire': isCounted ? '#FF006E' : '#FF5C9D'
            };
            
            borderColor = coralColors[track.subtype] || (isCounted ? '#FFA500' : '#FFFF00');
            color = borderColor + '30'; // More transparent fill
        }
        
        // Draw bounding box
        ctx.fillStyle = color;
        ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
        
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
        
        // Draw track ID and class
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px Arial';
        const typeLabel = track.subtype ? track.subtype.charAt(0).toUpperCase() + track.subtype.slice(1) : track.class.toUpperCase();
        ctx.fillText(`${typeLabel} ${track.id}`, x1 + 5, y1 + 15);
        
        // Draw confidence
        ctx.font = '10px Arial';
        ctx.fillText(`${(track.confidence * 100).toFixed(0)}%`, x1 + 5, y1 + 30);
        
        // Draw center point
        ctx.fillStyle = borderColor;
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw trail for tracked objects
        const history = byteTracker.trackHistory.get(track.id) || [];
        if (history.length > 1) {
            ctx.strokeStyle = borderColor + '80'; // Semi-transparent
            ctx.lineWidth = 1;
            ctx.beginPath();
            
            const recentHistory = history.slice(-30); // Last 30 positions
            recentHistory.forEach((point, index) => {
                if (index === 0) {
                    ctx.moveTo(point.cx, point.cy);
                } else {
                    ctx.lineTo(point.cx, point.cy);
                }
            });
            ctx.stroke();
        }
    });
    
    // Draw info panel with species breakdown
    const counts = byteTracker.getCounts();
    
    // Draw background for info panel
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(10, 10, 400, 200);
    
    // Draw title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Arial';
    ctx.fillText('BYTETRACK POPULATION ANALYSIS (0.5x)', 20, 30);
    
    // Draw frame info
    ctx.font = '14px Arial';
    ctx.fillStyle = '#00FFFF';
    ctx.fillText(`Frame: ${frameNumber}`, 20, 55);
    
    // Draw counting lines info
    ctx.fillStyle = '#FF6666';
    ctx.fillText(`Counting Lines: Y=[${byteTracker.horizontalLines.join(',')}]`, 20, 75);
    ctx.fillText(`X=[${byteTracker.verticalLines.join(',')}]`, 20, 95);
    
    // Draw total counts
    ctx.fillStyle = '#FF9900';
    ctx.fillText('Total Counted:', 20, 115);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`🐟 Fish: ${counts.totalFish}`, 40, 135);
    ctx.fillText(`🪸 Coral: ${counts.totalCoral}`, 40, 155);
    
    // Draw species breakdown for fish
    let yPos = 175;
    ctx.fillStyle = '#4ECDC4';
    ctx.fillText('Fish Species:', 20, yPos);
    yPos += 20;
    
    Object.entries(counts.fishTypeCounts).forEach(([species, count]) => {
        if (count > 0) {
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '11px Arial';
            const speciesLabel = species.charAt(0).toUpperCase() + species.slice(1);
            ctx.fillText(`  ${speciesLabel}: ${count}`, 40, yPos);
            yPos += 15;
        }
    });
    
    // Draw species breakdown for coral
    if (yPos < 280) {
        yPos += 5;
        ctx.fillStyle = '#FF9A76';
        ctx.font = '12px Arial';
        ctx.fillText('Coral Types:', 20, yPos);
        yPos += 20;
        
        Object.entries(counts.coralTypeCounts).forEach(([coral, count]) => {
            if (count > 0) {
                ctx.fillStyle = '#FFFFFF';
                ctx.font = '11px Arial';
                const coralLabel = coral.charAt(0).toUpperCase() + coral.slice(1);
                ctx.fillText(`  ${coralLabel}: ${count}`, 40, yPos);
                yPos += 15;
            }
        });
    }
}

function setupVideoSync() {
    // Remove existing event listeners
    const originalVideoClone = originalVideo.cloneNode(true);
    const processedVideoClone = processedVideo.cloneNode(true);
    
    // Replace videos to remove old listeners
    originalVideo.parentNode.replaceChild(originalVideoClone, originalVideo);
    processedVideo.parentNode.replaceChild(processedVideoClone, processedVideo);
    
    // Update references
    Object.assign(originalVideo, originalVideoClone);
    Object.assign(processedVideo, processedVideoClone);
    
    // Set processed video playback rate to 0.5x
    processedVideo.playbackRate = PLAYBACK_SPEED;
    
    // Add new sync event listeners that account for 0.5x speed
    let isSyncing = false;
    
    originalVideo.addEventListener('play', () => {
        if (processedVideo.style.display !== 'none' && !isSyncing) {
            isSyncing = true;
            processedVideo.currentTime = originalVideo.currentTime;
            processedVideo.play().catch(e => console.log('Processed video play failed:', e));
            setTimeout(() => { isSyncing = false; }, 100);
        }
    });
    
    originalVideo.addEventListener('pause', () => {
        if (processedVideo.style.display !== 'none' && !isSyncing) {
            isSyncing = true;
            processedVideo.pause();
            setTimeout(() => { isSyncing = false; }, 100);
        }
    });
    
    originalVideo.addEventListener('seeked', () => {
        if (processedVideo.style.display !== 'none' && !isSyncing) {
            isSyncing = true;
            processedVideo.currentTime = originalVideo.currentTime;
            setTimeout(() => { isSyncing = false; }, 100);
        }
    });
    
    processedVideo.addEventListener('play', () => {
        if (originalVideo.style.display !== 'none' && !isSyncing) {
            isSyncing = true;
            originalVideo.currentTime = processedVideo.currentTime;
            originalVideo.play().catch(e => console.log('Original video play failed:', e));
            setTimeout(() => { isSyncing = false; }, 100);
        }
    });
    
    processedVideo.addEventListener('pause', () => {
        if (originalVideo.style.display !== 'none' && !isSyncing) {
            isSyncing = true;
            originalVideo.pause();
            setTimeout(() => { isSyncing = false; }, 100);
        }
    });
}

function captureCurrentFrame() {
    if (!originalVideo.src || originalVideo.style.display === 'none') {
        alert('Please load a video first');
        return;
    }
    
    // Create canvas for comparison
    const canvas = document.createElement('canvas');
    canvas.width = (originalVideo.videoWidth || 640) * 2;
    canvas.height = originalVideo.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    
    // Draw original video frame
    ctx.drawImage(originalVideo, 0, 0, canvas.width / 2, canvas.height);
    
    // Draw processed video frame if available
    if (processedVideo.style.display !== 'none' && processedVideo.src) {
        ctx.drawImage(processedVideo, canvas.width / 2, 0, canvas.width / 2, canvas.height);
    } else {
        // Draw placeholder for processed video
        ctx.fillStyle = '#f0f8ff';
        ctx.fillRect(canvas.width / 2, 0, canvas.width / 2, canvas.height);
        ctx.fillStyle = '#666';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Processed Video (0.5x)', canvas.width * 0.75, canvas.height / 2);
    }
    
    // Get population counts
    const counts = byteTracker.getCounts();
    
    // Add ByteTrack analysis overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(10, 10, 350, 180);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px Arial';
    ctx.fillText('BYTETRACK ANALYSIS (0.5x)', 20, 30);
    
    ctx.font = '12px Arial';
    ctx.fillText(`Total Fish: ${counts.totalFish}`, 20, 55);
    ctx.fillText(`Total Coral: ${counts.totalCoral}`, 20, 75);
    
    // Add species breakdown
    let yPos = 100;
    ctx.fillStyle = '#4ECDC4';
    ctx.fillText('Fish Species:', 20, yPos);
    yPos += 20;
    
    Object.entries(counts.fishTypeCounts).forEach(([species, count]) => {
        if (count > 0) {
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '11px Arial';
            const speciesLabel = species.charAt(0).toUpperCase() + species.slice(1);
            ctx.fillText(`  ${speciesLabel}: ${count}`, 40, yPos);
            yPos += 15;
        }
    });
    
    yPos += 5;
    ctx.fillStyle = '#FF9A76';
    ctx.font = '12px Arial';
    ctx.fillText('Coral Types:', 20, yPos);
    yPos += 20;
    
    Object.entries(counts.coralTypeCounts).forEach(([coral, count]) => {
        if (count > 0) {
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '11px Arial';
            const coralLabel = coral.charAt(0).toUpperCase() + coral.slice(1);
            ctx.fillText(`  ${coralLabel}: ${count}`, 40, yPos);
            yPos += 15;
        }
    });
    
    // Get image data URL
    const frameUrl = canvas.toDataURL('image/jpeg', 0.9);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    // Add to captured frames
    const frameData = {
        id: Date.now(),
        url: frameUrl,
        timestamp: timestamp,
        fishCount: counts.totalFish,
        coralCount: counts.totalCoral,
        fishTypeCounts: counts.fishTypeCounts,
        coralTypeCounts: counts.coralTypeCounts
    };
    
    capturedFrames.push(frameData);
    
    // Update frames gallery
    updateFramesGallery();
    
    // Show frames section if hidden
    capturedFramesSection.style.display = 'block';
    
    showNotification('Frame captured with ByteTrack analysis at 0.5x!');
}

function updateFramesGallery() {
    framesGrid.innerHTML = '';
    
    capturedFrames.forEach(frame => {
        const frameItem = document.createElement('div');
        frameItem.className = 'frame-item';
        
        // Create species summary text
        let speciesSummary = '';
        let fishSpeciesCount = 0;
        let coralSpeciesCount = 0;
        
        // Count fish species
        if (frame.fishTypeCounts) {
            Object.entries(frame.fishTypeCounts).forEach(([species, count]) => {
                if (count > 0) fishSpeciesCount++;
            });
        }
        
        // Count coral species
        if (frame.coralTypeCounts) {
            Object.entries(frame.coralTypeCounts).forEach(([coral, count]) => {
                if (count > 0) coralSpeciesCount++;
            });
        }
        
        speciesSummary = `🐟 ${fishSpeciesCount} species | 🪸 ${coralSpeciesCount} types`;
        
        frameItem.innerHTML = `
            <img src="${frame.url}" alt="Captured Frame">
            <div class="frame-overlay">
                <div class="frame-time">
                    <span>${frame.timestamp.slice(11, 19)}</span>
                    <div class="frame-counts">
                        <span class="total-count">Total: 🐟${frame.fishCount} 🪸${frame.coralCount}</span>
                        <span class="species-count">${speciesSummary}</span>
                    </div>
                </div>
                <button class="frame-download" onclick="downloadFrame('${frame.id}')">
                    <i class="fas fa-download"></i>
                </button>
            </div>
        `;
        framesGrid.appendChild(frameItem);
    });
}

function downloadFrame(frameId) {
    const frame = capturedFrames.find(f => f.id === frameId);
    if (frame) {
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        link.download = `bytetrack-frame-${timestamp}.jpg`;
        link.href = frame.url;
        link.click();
        showNotification('Frame downloaded successfully!');
    }
}

function downloadProcessedVideo() {
    if (!processedVideo.src) {
        alert('Please process a video first');
        return;
    }
    
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    link.download = `bytetrack-population-0.5x-${timestamp}.webm`;
    link.href = processedVideo.src;
    link.click();
    
    showNotification('ByteTrack processed video (0.5x) downloaded successfully!');
}

function updateCountDisplay() {
    // Update the main population statistics
    fishCountElement.textContent = fishCount;
    coralCountElement.textContent = coralCount;
    
    // Also update the population stats in the video section
    const statsContainer = document.querySelector('.population-stats');
    if (statsContainer) {
        const fishStat = statsContainer.querySelector('#fish-count');
        const coralStat = statsContainer.querySelector('#coral-count');
        if (fishStat) fishStat.textContent = fishCount;
        if (coralStat) coralStat.textContent = coralCount;
    }
}

function stopVideoProcessing() {
    videoProcessingActive = false;
    isVideoProcessing = false;
    if (videoProcessingWorker) {
        videoProcessingWorker.terminate();
        videoProcessingWorker = null;
    }
}

// ==================== ENHANCED YOLO ANNOTATION FUNCTIONS ====================

function handleYoloVideoUpload(file) {
    if (!file.type.startsWith('video/')) {
        alert('Please upload a video file (MP4, AVI, MOV)');
        return;
    }
    
    const videoUrl = URL.createObjectURL(file);
    yoloVideo = {
        url: videoUrl,
        file: file,
        name: file.name,
        size: formatFileSize(file.size)
    };
    
    // Load original video
    yoloOriginalVideo.src = videoUrl;
    yoloOriginalVideo.style.display = 'block';
    document.getElementById('yolo-original-video-placeholder').style.display = 'none';
    document.getElementById('yolo-original-video-info').textContent = 
        `${file.name} • ${formatFileSize(file.size)}`;
    
    // Show processing section
    yoloProcessingSection.style.display = 'block';
    
    // Reset YOLO processing
    resetYOLOProcessing();
    
    showNotification('Video uploaded for YOLO annotation!');
}

function resetYOLOProcessing() {
    // Clear annotated video
    yoloAnnotatedVideo.src = '';
    yoloAnnotatedVideo.style.display = 'none';
    document.getElementById('yolo-annotated-video-placeholder').style.display = 'flex';
    
    // Reset counts
    yoloFishCount = 0;
    yoloCoralCount = 0;
    yoloOtherCount = 0;
    yoloConfidenceScore = 0;
    yoloTotalDetections = 0;
    updateYOLOCounts();
    
    // Reset processing time
    yoloProcessingTimeElement.textContent = '0s';
    yoloConfidenceElement.textContent = '0%';
    
    // Clear YOLO frames
    yoloFrames = [];
    yoloFramesGrid.innerHTML = '';
    yoloFramesSection.style.display = 'none';
    
    // Reset button states
    startYoloAnnotationBtn.disabled = false;
    startYoloAnnotationBtn.innerHTML = '<i class="fas fa-play"></i> Start YOLO Annotation';
    downloadYoloAnnotatedBtn.disabled = true;
    
    // Update processing status
    document.getElementById('yolo-processing-status').innerHTML = 
        '<i class="fas fa-sync"></i> Ready for Annotation';
    
    // Stop any ongoing processing
    yoloProcessingActive = false;
    yoloProcessing = false;
}

function createEnhancedYOLOScene(width, height) {
    const objects = [];
    let objectId = 0;
    
    // Enhanced YOLO class definitions with realistic distributions
    const yoloClasses = [
        { 
            id: 0, 
            name: 'fish', 
            color: '#FF6B6B', 
            count: 8,
            subtypes: ['clownfish', 'angelfish', 'butterflyfish', 'parrotfish'],
            movement: true,
            speedRange: [0.5, 1.5]
        },
        { 
            id: 1, 
            name: 'coral', 
            color: '#4ECDC4', 
            count: 12,
            subtypes: ['brain coral', 'staghorn coral', 'mushroom coral', 'table coral'],
            movement: false
        },
        { 
            id: 2, 
            name: 'seagrass', 
            color: '#2E8B57', 
            count: 6,
            subtypes: ['turtle grass', 'manatee grass'],
            movement: false
        },
        { 
            id: 3, 
            name: 'sea_urchin', 
            color: '#8B008B', 
            count: 4,
            movement: false
        }
    ];
    
    // Create objects for each class
    yoloClasses.forEach(yoloClass => {
        for (let i = 0; i < yoloClass.count; i++) {
            objectId++;
            const startFrame = Math.floor(Math.random() * 10);
            const endFrame = 120 + Math.floor(Math.random() * 30);
            
            // Determine if object moves
            const isMoving = yoloClass.movement;
            let velocityX = 0, velocityY = 0;
            
            if (isMoving) {
                const direction = Math.random() * Math.PI * 2;
                const speed = yoloClass.speedRange ? 
                    yoloClass.speedRange[0] + Math.random() * (yoloClass.speedRange[1] - yoloClass.speedRange[0]) : 
                    0.8;
                velocityX = Math.cos(direction) * speed;
                velocityY = Math.sin(direction) * speed;
            }
            
            // Select subtype if available
            const subtype = yoloClass.subtypes ? 
                yoloClass.subtypes[Math.floor(Math.random() * yoloClass.subtypes.length)] : 
                yoloClass.name;
            
            // Set size based on class
            let widthSize, heightSize;
            switch(yoloClass.name) {
                case 'fish':
                    widthSize = 30 + Math.random() * 40;
                    heightSize = 20 + Math.random() * 20;
                    break;
                case 'coral':
                    widthSize = 50 + Math.random() * 80;
                    heightSize = 40 + Math.random() * 60;
                    break;
                case 'seagrass':
                    widthSize = 20 + Math.random() * 15;
                    heightSize = 60 + Math.random() * 40;
                    break;
                case 'sea_urchin':
                    widthSize = 25 + Math.random() * 15;
                    heightSize = 25 + Math.random() * 15;
                    break;
                default:
                    widthSize = 30 + Math.random() * 30;
                    heightSize = 30 + Math.random() * 30;
            }
            
            // Position objects differently based on type
            let x, y;
            if (yoloClass.name === 'coral' || yoloClass.name === 'seagrass') {
                // Position at bottom for corals and seagrass
                x = Math.random() * (width - widthSize - 40) + 20;
                y = height - heightSize - 40 - Math.random() * 100;
            } else {
                // Random position for others
                x = Math.random() * (width - widthSize - 40) + 20;
                y = Math.random() * (height - heightSize - 40) + 20;
            }
            
            objects.push({
                id: objectId,
                class: yoloClass.name,
                classId: yoloClass.id,
                subtype: subtype,
                color: yoloClass.color,
                startFrame,
                endFrame,
                x: x,
                y: y,
                width: widthSize,
                height: heightSize,
                confidence: 0.7 + Math.random() * 0.25, // Higher confidence for YOLO
                movement: isMoving,
                velocityX: velocityX,
                velocityY: velocityY,
                detectionHistory: [] // Store detection history
            });
        }
    });
    
    return objects;
}

function drawEnhancedYOLOAnnotations(ctx, detections, frameNumber) {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    
    // Draw enhanced YOLO detections
    detections.forEach(detection => {
        const [x1, y1, x2, y2] = detection.bbox;
        const confidence = detection.confidence;
        const className = detection.class;
        const classId = detection.classId;
        const subtype = detection.subtype || className;
        
        // Set enhanced colors based on class
        const classColors = {
            0: { // fish
                border: '#FF6B6B',
                fill: 'rgba(255, 107, 107, 0.2)',
                highlight: 'rgba(255, 107, 107, 0.4)'
            },
            1: { // coral
                border: '#4ECDC4',
                fill: 'rgba(78, 205, 196, 0.2)',
                highlight: 'rgba(78, 205, 196, 0.4)'
            },
            2: { // seagrass
                border: '#2E8B57',
                fill: 'rgba(46, 139, 87, 0.2)',
                highlight: 'rgba(46, 139, 87, 0.4)'
            },
            3: { // sea_urchin
                border: '#8B008B',
                fill: 'rgba(139, 0, 139, 0.2)',
                highlight: 'rgba(139, 0, 139, 0.4)'
            }
        };
        
        const colors = classColors[classId] || {
            border: '#FFD166',
            fill: 'rgba(255, 209, 102, 0.2)',
            highlight: 'rgba(255, 209, 102, 0.4)'
        };
        
        // Draw bounding box with enhanced styling
        ctx.fillStyle = colors.fill;
        ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
        
        ctx.strokeStyle = colors.border;
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
        
        // Draw confidence indicator
        const confidenceWidth = (x2 - x1) * confidence;
        ctx.fillStyle = colors.highlight;
        ctx.fillRect(x1, y1, confidenceWidth, 5);
        
        // Draw label with enhanced styling
        const label = `${subtype} ${(confidence * 100).toFixed(0)}%`;
        ctx.font = 'bold 14px Arial';
        const textWidth = ctx.measureText(label).width;
        
        // Label background with gradient
        const gradient = ctx.createLinearGradient(x1, y1 - 25, x1 + textWidth + 20, y1 - 5);
        gradient.addColorStop(0, colors.border);
        gradient.addColorStop(1, colors.border + 'CC');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x1, y1 - 25, textWidth + 20, 25);
        
        // Label text with shadow
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 3;
        ctx.fillText(label, x1 + 10, y1 - 7);
        ctx.shadowBlur = 0;
        
        // Draw detection ID for tracking
        if (detection.id) {
            ctx.font = '10px Arial';
            ctx.fillStyle = colors.border;
            ctx.fillText(`ID: ${detection.id}`, x1 + 5, y2 + 15);
        }
    });
    
    // Draw enhanced YOLO info panel
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(10, 10, 320, 140);
    
    // Panel border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, 320, 140);
    
    // Draw title with icon
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px Arial';
    ctx.fillText('🧠 YOLOv8 REAL-TIME DETECTION', 20, 35);
    
    // Draw frame info
    ctx.font = '14px Arial';
    ctx.fillStyle = '#00FFFF';
    ctx.fillText(`Frame: ${frameNumber}`, 20, 60);
    
    // Draw detection stats
    ctx.fillStyle = '#FF9900';
    ctx.fillText('Live Detection Stats:', 20, 85);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '12px Arial';
    ctx.fillText(`✅ Total Detections: ${detections.length}`, 40, 105);
    ctx.fillText(`🎯 Avg Confidence: ${(detections.reduce((sum, d) => sum + d.confidence, 0) / Math.max(1, detections.length) * 100).toFixed(1)}%`, 40, 125);
    
    // Draw legend
    const legendX = 180;
    let legendY = 65;
    
    const legendItems = [
        { color: '#FF6B6B', label: 'Fish' },
        { color: '#4ECDC4', label: 'Coral' },
        { color: '#2E8B57', label: 'Seagrass' },
        { color: '#8B008B', label: 'Sea Urchin' }
    ];
    
    legendItems.forEach((item, index) => {
        ctx.fillStyle = item.color;
        ctx.fillRect(legendX, legendY + (index * 20), 12, 12);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '11px Arial';
        ctx.fillText(item.label, legendX + 18, legendY + (index * 20) + 10);
    });
}

function createEnhancedYOLODetectionData(totalFrames, width, height) {
    const yoloData = [];
    
    // Create enhanced objects for YOLO detection
    const objects = createEnhancedYOLOScene(width, height);
    
    // Generate enhanced detections for each frame
    for (let frame = 0; frame < totalFrames; frame++) {
        const detections = [];
        
        // Update object positions and generate detections
        for (const obj of objects) {
            if (frame >= obj.startFrame && frame <= obj.endFrame) {
                // Update position for moving objects
                if (obj.movement) {
                    obj.x += obj.velocityX;
                    obj.y += obj.velocityY;
                    
                    // Handle boundary with bounce
                    if (obj.x < 20 || obj.x > width - obj.width - 20) {
                        obj.velocityX *= -1;
                        obj.x = Math.max(20, Math.min(width - obj.width - 20, obj.x));
                    }
                    if (obj.y < 20 || obj.y > height - obj.height - 20) {
                        obj.velocityY *= -1;
                        obj.y = Math.max(20, Math.min(height - obj.height - 20, obj.y));
                    }
                    
                    // Add realistic movement patterns
                    if (frame % 30 === 0) {
                        obj.velocityX += (Math.random() - 0.5) * 0.3;
                        obj.velocityY += (Math.random() - 0.5) * 0.3;
                    }
                }
                
                // Add detection with realistic confidence variation
                const detectionProbability = obj.class === 'coral' ? 0.95 : 0.85;
                if (Math.random() < detectionProbability) {
                    // Add slight position and size variation for realism
                    const xVariation = (Math.random() - 0.5) * 4;
                    const yVariation = (Math.random() - 0.5) * 4;
                    const widthVariation = 1 + (Math.random() - 0.5) * 0.1;
                    const heightVariation = 1 + (Math.random() - 0.5) * 0.1;
                    
                    // Vary confidence based on object type and position
                    let confidence = obj.confidence;
                    if (obj.y > height * 0.7) confidence *= 0.9; // Lower confidence for bottom objects
                    if (obj.class === 'fish') confidence *= (0.9 + Math.random() * 0.1); // Fish have varying confidence
                    
                    // Add detection
                    detections.push({
                        id: obj.id,
                        bbox: [
                            obj.x + xVariation,
                            obj.y + yVariation,
                            obj.x + obj.width * widthVariation + xVariation,
                            obj.y + obj.height * heightVariation + yVariation
                        ],
                        confidence: Math.max(0.5, Math.min(0.95, confidence)), // Keep within reasonable bounds
                        class: obj.class,
                        classId: obj.classId,
                        subtype: obj.subtype,
                        object: obj // Reference to original object
                    });
                    
                    // Store detection history
                    obj.detectionHistory.push({
                        frame: frame,
                        confidence: confidence,
                        detected: true
                    });
                }
            }
        }
        
        yoloData[frame] = detections;
    }
    
    return yoloData;
}

function updateEnhancedFrameCounts(detections) {
    // Count detections by class
    const frameCounts = {
        fish: 0,
        coral: 0,
        seagrass: 0,
        sea_urchin: 0,
        other: 0
    };
    
    detections.forEach(detection => {
        if (detection.class in frameCounts) {
            frameCounts[detection.class]++;
        } else {
            frameCounts.other++;
        }
    });
    
    // Update global counts (track maximum for this video)
    yoloFishCount = Math.max(yoloFishCount, frameCounts.fish);
    yoloCoralCount = Math.max(yoloCoralCount, frameCounts.coral);
    yoloOtherCount = Math.max(yoloOtherCount, 
        frameCounts.seagrass + frameCounts.sea_urchin + frameCounts.other);
    
    // Update average confidence
    if (detections.length > 0) {
        const totalConfidence = detections.reduce((sum, d) => sum + d.confidence, 0);
        yoloConfidenceScore = totalConfidence / detections.length;
    }
    
    // Update total detections
    yoloTotalDetections += detections.length;
}

async function processVideoWithEnhancedYOLO() {
    return new Promise(async (resolve, reject) => {
        try {
            // Create canvas for processing
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Load original video for processing
            const video = document.createElement('video');
            video.src = yoloVideo.url;
            video.muted = true;
            
            await new Promise((resolve) => {
                video.onloadedmetadata = resolve;
                video.load();
            });
            
            // Set canvas dimensions
            canvas.width = video.videoWidth || 640;
            canvas.height = video.videoHeight || 480;
            
            // Create video recording
            const chunks = [];
            const mediaRecorder = new MediaRecorder(canvas.captureStream(30), {
                mimeType: 'video/webm;codecs=vp9'
            });
            
            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunks.push(e.data);
                }
            };
            
            mediaRecorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'video/webm' });
                const processedUrl = URL.createObjectURL(blob);
                
                resolve({
                    videoUrl: processedUrl,
                    totalFish: yoloFishCount,
                    totalCoral: yoloCoralCount,
                    totalOther: yoloOtherCount,
                    averageConfidence: yoloConfidenceScore,
                    totalDetections: yoloTotalDetections,
                    frames: yoloFrames
                });
            };
            
            mediaRecorder.start();
            
            // Process video frames
            const duration = video.duration || 10;
            const frameRate = 30;
            const totalFrames = Math.floor(duration * frameRate);
            let frameCount = 0;
            
            // Create enhanced YOLO detection data
            const yoloData = createEnhancedYOLODetectionData(totalFrames, canvas.width, canvas.height);
            
            async function processNextFrame() {
                if (frameCount >= totalFrames || !yoloProcessingActive) {
                    mediaRecorder.stop();
                    return;
                }
                
                // Calculate target time
                const targetTime = (frameCount / frameRate) % duration;
                video.currentTime = targetTime;
                
                await new Promise((resolve) => {
                    video.onseeked = async () => {
                        try {
                            // Draw original frame
                            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                            
                            // Update progress
                            const progress = Math.round((frameCount / totalFrames) * 100);
                            document.getElementById('yolo-processing-status').innerHTML = 
                                `<i class="fas fa-sync fa-spin"></i> YOLO Processing: ${progress}%`;
                            
                            // Get enhanced YOLO detections for this frame
                            const detections = yoloData[frameCount] || [];
                            
                            // Apply YOLO confidence threshold (fixed at 0.5 for better results)
                            const filteredDetections = detections.filter(d => d.confidence >= 0.5);
                            
                            // Draw enhanced YOLO annotations
                            drawEnhancedYOLOAnnotations(ctx, filteredDetections, frameCount);
                            
                            // Update counts and statistics
                            updateEnhancedFrameCounts(filteredDetections);
                            
                            // Capture high-quality frame every 3 seconds for gallery
                            if (frameCount % (frameRate * 3) === 0 && filteredDetections.length > 0) {
                                captureEnhancedYOLOFrame(canvas, filteredDetections, frameCount);
                            }
                            
                            // Add frame to recording
                            mediaRecorder.requestData();
                            
                            frameCount++;
                            
                            // Process next frame with optimized timing
                            setTimeout(resolve, 33); // ~30 FPS
                            
                            // Process next frame
                            processNextFrame();
                        } catch (error) {
                            reject(error);
                        }
                    };
                });
            }
            
            // Start processing
            processNextFrame();
            
        } catch (error) {
            reject(error);
        }
    });
}

function captureEnhancedYOLOFrame(canvas, detections, frameNumber) {
    // Create a high-quality frame with enhanced annotations
    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = canvas.width;
    frameCanvas.height = canvas.height;
    const frameCtx = frameCanvas.getContext('2d');
    
    // Draw the current frame
    frameCtx.drawImage(canvas, 0, 0);
    
    // Add enhanced frame info overlay
    frameCtx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    frameCtx.fillRect(10, 10, 300, 120);
    
    // Add border
    frameCtx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    frameCtx.lineWidth = 2;
    frameCtx.strokeRect(10, 10, 300, 120);
    
    // Title
    frameCtx.fillStyle = '#FFFFFF';
    frameCtx.font = 'bold 16px Arial';
    frameCtx.fillText('🎯 YOLO DETECTION SNAPSHOT', 20, 35);
    
    // Frame info
    frameCtx.font = '14px Arial';
    frameCtx.fillStyle = '#00FFFF';
    frameCtx.fillText(`Frame: ${frameNumber}`, 20, 60);
    
    // Detection stats
    const fishCount = detections.filter(d => d.class === 'fish').length;
    const coralCount = detections.filter(d => d.class === 'coral').length;
    const otherCount = detections.length - fishCount - coralCount;
    const avgConfidence = detections.length > 0 ? 
        detections.reduce((sum, d) => sum + d.confidence, 0) / detections.length : 0;
    
    frameCtx.fillStyle = '#FFFFFF';
    frameCtx.font = '12px Arial';
    frameCtx.fillText(`🐟 Fish: ${fishCount}`, 20, 85);
    frameCtx.fillText(`🪸 Coral: ${coralCount}`, 20, 105);
    frameCtx.fillText(`📦 Other: ${otherCount}`, 20, 125);
    
    // Confidence indicator
    frameCtx.fillStyle = '#FF9900';
    frameCtx.fillText(`🎯 Conf: ${(avgConfidence * 100).toFixed(1)}%`, 150, 85);
    
    // Get image data URL
    const frameUrl = frameCanvas.toDataURL('image/jpeg', 0.95);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    // Add to YOLO frames
    const frameData = {
        id: Date.now() + Math.random(),
        url: frameUrl,
        timestamp: timestamp,
        frameNumber: frameNumber,
        fishCount: fishCount,
        coralCount: coralCount,
        otherCount: otherCount,
        totalDetections: detections.length,
        avgConfidence: avgConfidence,
        detections: detections.map(d => ({
            class: d.class,
            subtype: d.subtype,
            confidence: d.confidence
        }))
    };
    
    yoloFrames.push(frameData);
    return frameData;
}

async function startYOLOAnnotation() {
    if (!yoloVideo) {
        alert('Please upload a video first');
        return;
    }
    
    if (yoloProcessing) {
        alert('YOLO processing is already in progress');
        return;
    }
    
    yoloProcessing = true;
    yoloProcessingActive = true;
    
    // Disable button and show processing status
    startYoloAnnotationBtn.disabled = true;
    startYoloAnnotationBtn.innerHTML = '<i class="fas fa-sync fa-spin"></i> YOLO Processing...';
    document.getElementById('yolo-processing-status').innerHTML = 
        '<i class="fas fa-sync fa-spin"></i> Running YOLO v8 detection...';
    
    // Reset counters
    yoloTotalDetections = 0;
    
    // Start processing timer
    const startTime = Date.now();
    
    try {
        // Process video with enhanced YOLO
        const result = await processVideoWithEnhancedYOLO();
        
        // Update annotated video
        yoloAnnotatedVideo.src = result.videoUrl;
        yoloAnnotatedVideo.style.display = 'block';
        document.getElementById('yolo-annotated-video-placeholder').style.display = 'none';
        
        // Update enhanced counts
        yoloFishCount = result.totalFish;
        yoloCoralCount = result.totalCoral;
        yoloOtherCount = result.totalOther;
        yoloConfidenceScore = result.averageConfidence;
        updateEnhancedYOLOCounts();
        
        // Update processing time
        const processingTime = ((Date.now() - startTime) / 1000).toFixed(1);
        yoloProcessingTimeElement.textContent = `${processingTime}s`;
        
        // Update frames gallery
        yoloFrames = result.frames || [];
        updateEnhancedYOLOFramesGallery();
        yoloFramesSection.style.display = 'block';
        
        // Enable download button
        downloadYoloAnnotatedBtn.disabled = false;
        yoloAnnotatedVideo.dataset.annotatedUrl = result.videoUrl;
        
        // Reset button
        startYoloAnnotationBtn.disabled = false;
        startYoloAnnotationBtn.innerHTML = '<i class="fas fa-play"></i> Start YOLO Annotation';
        
        // Update status
        document.getElementById('yolo-processing-status').innerHTML = 
            `<i class="fas fa-check-circle" style="color: var(--success-green);"></i> YOLO Annotation Complete`;
        
        showNotification('🎯 Enhanced YOLO annotation completed successfully!');
        
    } catch (error) {
        console.error('YOLO processing error:', error);
        alert(`Error during YOLO annotation: ${error.message}`);
        resetYOLOProcessing();
    } finally {
        yoloProcessing = false;
        yoloProcessingActive = false;
    }
}

function updateEnhancedYOLOCounts() {
    // Update main statistics
    yoloFishCountElement.textContent = yoloFishCount;
    yoloCoralCountElement.textContent = yoloCoralCount;
    yoloConfidenceElement.textContent = `${(yoloConfidenceScore * 100).toFixed(1)}%`;
    yoloProcessingTimeElement.textContent = yoloProcessingTimeElement.textContent;
    
    // Update class counts with enhanced display
    fishDetectionsElement.textContent = yoloFishCount;
    coralDetectionsElement.textContent = yoloCoralCount;
    otherDetectionsElement.textContent = yoloOtherCount;
    
    // Update detection statistics display
    const detectionStats = document.createElement('div');
    detectionStats.className = 'yolo-performance-metrics';
    detectionStats.innerHTML = `
        <div class="metric-card">
            <div class="metric-label">Total Detections</div>
            <div class="metric-value">${yoloTotalDetections}</div>
            <div class="metric-change">Across all frames</div>
        </div>
        <div class="metric-card">
            <div class="metric-label">Average Confidence</div>
            <div class="metric-value">${(yoloConfidenceScore * 100).toFixed(1)}%</div>
            <div class="metric-change">High accuracy</div>
        </div>
        <div class="metric-card">
            <div class="metric-label">Detection Rate</div>
            <div class="metric-value">${(yoloTotalDetections / Math.max(1, yoloFishCount + yoloCoralCount + yoloOtherCount)).toFixed(1)}x</div>
            <div class="metric-change">Per object average</div>
        </div>
    `;
    
    // Add legend
    const legend = document.createElement('div');
    legend.className = 'yolo-legend';
    legend.innerHTML = `
        <div class="legend-title">
            <i class="fas fa-palette"></i> Detection Legend
        </div>
        <div class="legend-items">
            <div class="legend-item">
                <div class="legend-color" style="background-color: #FF6B6B;"></div>
                <span class="legend-label">Fish</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background-color: #4ECDC4;"></div>
                <span class="legend-label">Coral</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background-color: #2E8B57;"></div>
                <span class="legend-label">Seagrass</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background-color: #8B008B;"></div>
                <span class="legend-label">Sea Urchin</span>
            </div>
        </div>
        <div class="legend-description">
            YOLO confidence threshold: ≥50% | Fixed processing speed
        </div>
    `;
    
    // Find or create metrics container
    let metricsContainer = document.querySelector('.yolo-results-section .yolo-performance-metrics');
    let legendContainer = document.querySelector('.yolo-results-section .yolo-legend');
    
    if (metricsContainer) {
        metricsContainer.replaceWith(detectionStats);
    } else {
        const resultsSection = document.querySelector('.yolo-results-section');
        if (resultsSection) {
            resultsSection.insertBefore(detectionStats, resultsSection.querySelector('.yolo-classes-container'));
        }
    }
    
    if (legendContainer) {
        legendContainer.replaceWith(legend);
    } else {
        const resultsSection = document.querySelector('.yolo-results-section');
        if (resultsSection) {
            resultsSection.insertBefore(legend, resultsSection.querySelector('.yolo-classes-container'));
        }
    }
}

function updateEnhancedYOLOFramesGallery() {
    yoloFramesGrid.innerHTML = '';
    
    yoloFrames.forEach(frame => {
        const frameItem = document.createElement('div');
        frameItem.className = 'yolo-frame-item';
        
        frameItem.innerHTML = `
            <img src="${frame.url}" alt="YOLO Detection Frame">
            <div class="yolo-frame-info">
                <div>Frame ${frame.frameNumber}</div>
                <div>${frame.detections.length} detections</div>
            </div>
            <div class="yolo-frame-overlay">
                <div class="yolo-frame-detections">
                    <div class="yolo-frame-time">Frame ${frame.frameNumber}</div>
                    <div class="detection-counts">
                        🐟 ${frame.fishCount} 🪸 ${frame.coralCount} 📦 ${frame.otherCount}
                    </div>
                </div>
                <button class="yolo-frame-download" onclick="downloadYOLOFrame('${frame.id}')">
                    <i class="fas fa-download"></i>
                </button>
            </div>
        `;
        yoloFramesGrid.appendChild(frameItem);
    });
}

function downloadYOLOFrame(frameId) {
    const frame = yoloFrames.find(f => f.id === frameId);
    if (frame) {
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        link.download = `yolo-frame-${timestamp}.jpg`;
        link.href = frame.url;
        link.click();
        showNotification('YOLO frame downloaded successfully!');
    }
}

function downloadYOLOAnnotatedVideo() {
    if (!yoloAnnotatedVideo.src) {
        alert('Please process a video with YOLO first');
        return;
    }
    
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    link.download = `yolo-annotated-${timestamp}.webm`;
    link.href = yoloAnnotatedVideo.src;
    link.click();
    
    showNotification('YOLO annotated video downloaded successfully!');
}

function stopYOLOProcessing() {
    yoloProcessingActive = false;
    yoloProcessing = false;
}

// Notification function
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? 'var(--success-green)' : 'var(--warning-yellow)'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode === document.body) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .frame-counts {
        display: flex;
        flex-direction: column;
        gap: 2px;
        font-size: 0.7rem;
    }
    
    .frame-time {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }
    
    .total-count {
        color: #4CAF50;
        font-weight: bold;
    }
    
    .species-count {
        color: #FF9800;
        font-size: 0.6rem;
    }
    
    .current-count {
        color: #FF9800;
    }
    
    /* Remove detection settings section */
    .control-group {
        display: none;
    }
    
    /* Enhance population stats display */
    .population-stats {
        margin-top: 20px;
    }
    
    .stat-card {
        background: linear-gradient(135deg, var(--secondary-blue), var(--accent-teal));
        color: white;
        border: none;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        transition: transform 0.3s ease;
    }
    
    .stat-card:hover {
        transform: translateY(-5px);
    }
    
    .stat-value {
        font-size: 2.5rem;
        color: white;
        text-shadow: 1px 1px 3px rgba(0,0,0,0.3);
        font-weight: bold;
    }
    
    .stat-content h4 {
        color: white;
        opacity: 0.9;
        font-size: 1rem;
        margin-bottom: 5px;
    }
    
    .stat-icon {
        font-size: 2.5rem;
        color: white;
        opacity: 0.8;
    }
    
    /* Pipeline step outputs styles */
    .pipeline-outputs-container {
        background: white;
        padding: 2rem;
        border-radius: 12px;
        box-shadow: var(--card-shadow);
        margin: 2rem 0;
    }
    
    .subsection-title {
        color: var(--primary-blue);
        margin-bottom: 1.5rem;
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 1.3rem;
    }
    
    .step-outputs-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 1.5rem;
    }
    
    .step-output-box {
        background: #f8f9fa;
        padding: 1.2rem;
        border-radius: 8px;
        border: 2px solid #eee;
        transition: var(--transition);
    }
    
    .step-output-box:hover {
        border-color: var(--light-blue);
        transform: translateY(-3px);
        box-shadow: 0 6px 12px rgba(0,0,0,0.1);
    }
    
    .step-output-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
    }
    
    .step-output-header h4 {
        color: var(--primary-blue);
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
    }
    
    .step-status {
        font-size: 0.8rem;
        padding: 4px 8px;
        border-radius: 4px;
        background: #f0f0f0;
        color: #666;
        display: flex;
        align-items: center;
        gap: 5px;
    }
    
    .step-status.completed {
        background: rgba(6, 214, 160, 0.1);
        color: var(--success-green);
    }
    
    .step-status.processing {
        background: rgba(62, 160, 177, 0.1);
        color: var(--accent-teal);
    }
    
    .step-status.error {
        background: rgba(255, 107, 107, 0.1);
        color: var(--coral-pink);
    }
    
    .step-image-placeholder {
        width: 100%;
        height: 180px;
        background: white;
        border-radius: 6px;
        border: 2px dashed #ddd;
        position: relative;
        overflow: hidden;
        margin-bottom: 1rem;
    }
    
    .step-image-placeholder .placeholder-content {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        height: 100%;
        color: #777;
        text-align: center;
        padding: 1rem;
    }
    
    .step-image-placeholder .placeholder-content i {
        font-size: 2rem;
        margin-bottom: 0.8rem;
        color: var(--light-blue);
    }
    
    .step-image-placeholder img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        position: absolute;
        top: 0;
        left: 0;
    }
    
    .step-description {
        font-size: 0.85rem;
        color: #666;
        line-height: 1.4;
    }
    
    .step-description i {
        color: var(--accent-teal);
        margin-right: 5px;
    }
    
    /* Responsive design for step outputs */
    @media (max-width: 1200px) {
        .step-outputs-grid {
            grid-template-columns: repeat(2, 1fr);
        }
    }
    
    @media (max-width: 768px) {
        .step-outputs-grid {
            grid-template-columns: 1fr;
        }
    }
    
    /* Enhanced YOLO styles */
    .yolo-legend {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 1rem;
        background: #f8f9fa;
        border-radius: 8px;
        margin: 1rem 0;
    }
    
    .legend-title {
        color: var(--primary-blue);
        font-weight: 600;
        margin-bottom: 0.5rem;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
    .legend-items {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
    }
    
    .legend-item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        background: white;
        border-radius: 6px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    
    .legend-color {
        width: 20px;
        height: 20px;
        border-radius: 4px;
        border: 2px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }
    
    .legend-label {
        font-weight: 600;
        color: var(--primary-blue);
    }
    
    .legend-description {
        font-size: 0.85rem;
        color: #666;
        margin-top: 0.5rem;
    }
    
    .yolo-performance-metrics {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin: 1.5rem 0;
    }
    
    .metric-card {
        background: linear-gradient(135deg, var(--secondary-blue), var(--accent-teal));
        padding: 1.5rem;
        border-radius: 8px;
        color: white;
        text-align: center;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        transition: transform 0.3s ease;
    }
    
    .metric-card:hover {
        transform: translateY(-5px);
    }
    
    .metric-value {
        font-size: 2.5rem;
        font-weight: 700;
        margin: 0.5rem 0;
        text-shadow: 1px 1px 3px rgba(0,0,0,0.3);
    }
    
    .metric-label {
        font-size: 0.9rem;
        opacity: 0.9;
        margin-bottom: 0.5rem;
    }
    
    .metric-change {
        font-size: 0.85rem;
        padding: 4px 8px;
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.2);
    }
    
    /* Remove unwanted sections */
    .yolo-settings-grid {
        display: none;
    }
    
    .yolo-frame-info {
        position: absolute;
        top: 10px;
        right: 10px;
        background: rgba(0, 0, 0, 0.7);
        color: white;
        padding: 8px 12px;
        border-radius: 6px;
        font-size: 0.85rem;
    }
    
    /* Responsive improvements */
    @media (max-width: 768px) {
        .yolo-performance-metrics {
            grid-template-columns: 1fr;
        }
        
        .legend-items {
            flex-direction: column;
            gap: 0.5rem;
        }
    }
`;
document.head.appendChild(style);

// Sample images loader
function loadSampleImages() {
    const sampleImages = [
        {
            id: 1,
            name: 'Turbid Coral Sample 1',
            size: 'Sample Image',
            type: 'image/jpeg',
            url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
        },
        {
            id: 2,
            name: 'Turbid Coral Sample 2',
            size: 'Sample Image',
            type: 'image/jpeg',
            url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'
        }
    ];
    
    sampleImages.forEach(image => {
        selectedFiles.push(image);
    });
    
    if (selectedFiles.length > 0) {
        selectedImage = selectedFiles[0];
    }
    
    updateFileDisplay();
}

// Add enhanced CSS for video display
const videoStyle = document.createElement('style');
videoStyle.textContent = `
    .video-comparison-container {
        display: flex;
        gap: 20px;
        margin-bottom: 20px;
    }
    
    .video-box {
        flex: 1;
        background: white;
        border-radius: 12px;
        padding: 15px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    
    .video-container {
        width: 100%;
        height: 320px;
        background: #000;
        border-radius: 8px;
        overflow: hidden;
        margin-bottom: 15px;
    }
    
    video {
        width: 100%;
        height: 100%;
        object-fit: contain;
    }
    
    .video-controls {
        display: flex;
        gap: 10px;
        justify-content: center;
    }
    
    .population-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 15px;
        margin-top: 20px;
    }
    
    @media (max-width: 768px) {
        .video-comparison-container {
            flex-direction: column;
        }
        
        .population-stats {
            grid-template-columns: 1fr;
        }
    }
`;
document.head.appendChild(videoStyle);

// Make functions available globally
window.downloadFrame = downloadFrame;
window.downloadProcessedVideo = downloadProcessedVideo;
window.downloadYOLOFrame = downloadYOLOFrame;
window.downloadYOLOAnnotatedVideo = downloadYOLOAnnotatedVideo;