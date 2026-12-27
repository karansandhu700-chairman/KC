// Reads the words in a screenshot with the Mac's own text reader: swift words.swift picture.png
import AppKit
import Vision

let picture = NSImage(contentsOfFile: CommandLine.arguments[1])!
let read = VNRecognizeTextRequest()
read.recognitionLevel = .accurate
try! VNImageRequestHandler(cgImage: picture.cgImage(forProposedRect: nil, context: nil, hints: nil)!).perform([read])
print((read.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: " "))
