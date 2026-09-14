"""
HTTP Server and REST API for Modular Exam LaTeX Studio
"""

import http.server
import json
import os
import socketserver
import urllib.parse
from .models import Exam
from .generator import LatexGenerator
from .randomizer import ExamRandomizer

PORT = 8000
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB_DIR = os.path.join(BASE_DIR, "web")


class ExamApiHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def do_POST(self):
        url = urllib.parse.urlparse(self.path)

        if url.path == "/api/generate_latex":
            self._handle_generate_latex()
        elif url.path == "/api/randomize":
            self._handle_randomize()
        else:
            self.send_error(404, "Endpoint not found")

    def _handle_generate_latex(self):
        content_length = int(self.headers.get("Content-Length", 0))
        post_data = self.rfile.read(content_length).decode("utf-8")

        try:
            exam_data = json.loads(post_data)
            exam = Exam.from_dict(exam_data)
            gen = LatexGenerator(exam)
            latex_code = gen.generate()

            response_data = {
                "success": True,
                "latex": latex_code,
                "total_points": exam.total_points,
                "question_count": len(exam.questions)
            }
            self._send_json(response_data)
        except Exception as e:
            self._send_json({"success": False, "error": str(e)}, status=400)

    def _handle_randomize(self):
        content_length = int(self.headers.get("Content-Length", 0))
        post_data = self.rfile.read(content_length).decode("utf-8")

        try:
            payload = json.loads(post_data)
            exam_data = payload.get("exam", {})
            version_names = payload.get("versions", ["A", "B"])
            shuffle_q = payload.get("shuffle_questions", True)
            shuffle_mcq = payload.get("shuffle_mcq", True)

            base_exam = Exam.from_dict(exam_data)
            pairs = ExamRandomizer.generate_versions(
                base_exam,
                version_names=version_names,
                shuffle_questions=shuffle_q,
                shuffle_mcq_choices=shuffle_mcq
            )

            results = []
            for student_exam, teacher_exam in pairs:
                ver = student_exam.metadata.booklet_version
                stu_latex = LatexGenerator(student_exam).generate()
                sol_latex = LatexGenerator(teacher_exam).generate()
                results.append({
                    "version": ver,
                    "student_exam": student_exam.to_dict(),
                    "student_latex": stu_latex,
                    "solution_latex": sol_latex
                })

            self._send_json({"success": True, "versions": results})
        except Exception as e:
            self._send_json({"success": False, "error": str(e)}, status=400)

    def _send_json(self, data: dict, status: int = 200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)


def run_server(port=PORT):
    # Enable address reuse to prevent "Address already in use" errors on restarts
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", port), ExamApiHandler) as httpd:
        print(f"==================================================")
        print(f"🚀 ITU LaTeX Exam Studio running at: http://localhost:{port}")
        print(f"Press Ctrl+C to stop the server")
        print(f"==================================================")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server...")
            httpd.server_close()


if __name__ == "__main__":
    run_server()
