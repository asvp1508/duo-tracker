# Copy text reader

`find.onnx` finds lines of writing in a photo and `read.onnx` reads one line. Both are PP-OCRv6 small by PaddleOCR (Baidu), taken from the `rapidocr` 3.10.1 package on PyPI and used under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0).

Changed from the originals: numbers are stored in half precision, and the last layer of `read.onnx` was cut from 18,710 letters to the 538 in `js/copytext/copytext-letters.js`, in the same order. Together that took them from 31 MB to 11 MB.
