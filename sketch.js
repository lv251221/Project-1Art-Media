/*
 * This p5.js sketch displays two white eyes with pupils that follow the user's head.
 */

let faceMesh;
let video;
let faces = [];
let eyeImage;
let processedEyeImg;
let options = { maxFaces: 1, refineLandmarks: false, flipHorizontal: false };

// Variables to track the pupil's position
let currentPupilOffsetX = 0;
let currentPupilOffsetY = 0;

function preload() {
  faceMesh = ml5.faceMesh(options);
  // It's important to have the eye image in the same directory as this sketch file.
  eyeImage = loadImage('Eye empty from adobe stock.png');
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  video = createCapture(VIDEO);
  video.size(windowWidth, windowHeight);
  video.hide();
  faceMesh.detectStart(video, gotFaces);

  // --- Pixel Manipulation to Make the Eye Image Pure White ---
  processedEyeImg = createImage(eyeImage.width, eyeImage.height);
  processedEyeImg.loadPixels();
  eyeImage.loadPixels();

  for (let i = 0; i < eyeImage.pixels.length; i += 4) {
    let r = eyeImage.pixels[i];
    let g = eyeImage.pixels[i + 1];
    let b = eyeImage.pixels[i + 2];
    let a = eyeImage.pixels[i + 3];

    if (r < 100 && g < 100 && b < 100) {
      processedEyeImg.pixels[i] = 255;
      processedEyeImg.pixels[i + 1] = 255;
      processedEyeImg.pixels[i + 2] = 255;
      processedEyeImg.pixels[i + 3] = a;
    } else if (r > 150 && g > 150 && b > 150) {
      processedEyeImg.pixels[i] = r;
      processedEyeImg.pixels[i + 1] = g;
      processedEyeImg.pixels[i + 2] = b;
      processedEyeImg.pixels[i + 3] = 0;
    } else {
      processedEyeImg.pixels[i] = r;
      processedEyeImg.pixels[i + 1] = g;
      processedEyeImg.pixels[i + 2] = b;
      processedEyeImg.pixels[i + 3] = a;
    }
  }
  processedEyeImg.updatePixels();
}

function draw() {
  background(0);

  let imgWidth = 500;
  let imgHeight = imgWidth * (processedEyeImg.height / processedEyeImg.width);
  // This manual offset centers the pupil vertically within the eye image at its resting state.
  let pupilVerticalOffset = 60;

  let horizontalSpacing = 150;
  let leftEyeX = width / 2 - horizontalSpacing;
  let rightEyeX = width / 2 + horizontalSpacing;
  let eyeY = height / 2;

  imageMode(CENTER);
  image(processedEyeImg, leftEyeX, eyeY, imgWidth, imgHeight);
  image(processedEyeImg, rightEyeX, eyeY, imgWidth, imgHeight);

  // Check if a face is detected
  if (faces.length > 0) {
    let face = faces[0];

    let leftEye = face.keypoints.filter(kp => kp && kp.name && kp.name.includes("leftEye"));
    let rightEye = face.keypoints.filter(kp => kp && kp.name && kp.name.includes("rightEye"));

    let leftEyeCenter = {
      x: (min(leftEye.map(p => p.x)) + max(leftEye.map(p => p.x))) / 2,
      y: (min(leftEye.map(p => p.y)) + max(leftEye.map(p => p.y))) / 2
    };
    let rightEyeCenter = {
      x: (min(rightEye.map(p => p.x)) + max(rightEye.map(p => p.x))) / 2,
      y: (min(rightEye.map(p => p.y)) + max(rightEye.map(p => p.y))) / 2
    };

    let headCenterX = (leftEyeCenter.x + rightEyeCenter.x) / 2;
    let headCenterY = (leftEyeCenter.y + rightEyeCenter.y) / 2;

    let pupilRange = 40;
    let pupilOffsetX = map(headCenterX, 0, video.width, -pupilRange, pupilRange);

    // We constrain the pupil's movement to a tight range for smooth tracking.
    let verticalLimit = 20;
    currentPupilOffsetX = constrain(pupilOffsetX, -40, 40);
    currentPupilOffsetY = constrain(map(headCenterY, 0, video.height, -verticalLimit, verticalLimit), -verticalLimit, verticalLimit);

  } else {
    // If no face is detected, reset the pupil position back to the center of the eye.
    currentPupilOffsetX = 0;
    currentPupilOffsetY = 0;
  }

  fill(255);
  noStroke();

  // Draw the pupils using the updated offsets.
  // The vertical offset is applied here to correct the resting position.
  ellipse(leftEyeX + currentPupilOffsetX, eyeY + currentPupilOffsetY - pupilVerticalOffset, 40, 40);
  ellipse(rightEyeX + currentPupilOffsetX, eyeY + currentPupilOffsetY - pupilVerticalOffset, 40, 40);
}

function gotFaces(results) {
  faces = results;
}
