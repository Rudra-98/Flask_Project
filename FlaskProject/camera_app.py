import cv2
from flask import Flask, render_template, request,Response


app= Flask(__name__)
camera = cv2.VideoCapture(0)



# @app.route('/')
# def index():
#     return render_template("index.html")


def generate_frames():
    while True:
        success, frame = camera.read()
        if not success:
            break
        else:
            #encode the frame into jpg
            ret , buffer= cv2.imencode('.jpg', frame)
            frame = buffer.tobytes()
        yield(b'--frame\r\n'b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')

@app.route('/video')
def video():
    return Response(generate_frames(),mimetype='multipart/x-mixed-replace; boundary=frame')


if __name__ == '__main__':
    app.run(debug=True)



