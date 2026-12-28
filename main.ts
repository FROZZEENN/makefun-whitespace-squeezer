import fs from "node:fs";
import path from "node:path";

const inputDirectory = "/input";
const outputDirectory = "/output";

const inputFiles = fs.readdirSync(inputDirectory);
const inputFileName = inputFiles[0];
const inputPath = path.join(inputDirectory, inputFileName);
const input = fs.readFileSync(inputPath);

const source = new Uint8Array(input.buffer, input.byteOffset, input.length);
const outputBuffer = Buffer.allocUnsafe(input.length);
const target = new Uint8Array(
  outputBuffer.buffer,
  outputBuffer.byteOffset,
  outputBuffer.length,
);

let writeIndex = 0;
let atLineStart = true;
let pendingSpace = false;
const sourceLength = source.length;

for (let readIndex = 0; readIndex < sourceLength; readIndex++) {
  const byte = source[readIndex];

  if (byte === 0x20 || byte === 0x09) {
    if (!atLineStart) {
      pendingSpace = true;
    }
    continue;
  }

  if (byte === 0x0a) {
    target[writeIndex++] = byte;
    atLineStart = true;
    pendingSpace = false;
    continue;
  }

  if (pendingSpace) {
    target[writeIndex++] = 0x20;
    pendingSpace = false;
  }
  target[writeIndex++] = byte;
  atLineStart = false;
}

const outputFileName = inputFileName.replace(/\.in$/, ".out");
const outputPath = path.join(outputDirectory, outputFileName);
fs.writeFileSync(outputPath, outputBuffer.subarray(0, writeIndex));
