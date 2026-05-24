from flask import Flask,redirect,url_for,render_template,request

app = Flask(__name__)


@app.route('/')
def welcome():  # put application's code here
    return render_template('index.html')
@app.route('/success/<int:score>')
def success(score):
    res=''
    if score >= 50:
        res='PASS'
    else:
        res='FAIL'
    result = {'score':score,'res':res}
    return render_template('final_result.html',final_result=result)

@app.route('/fail/<int:score>')
def fail(score):
    return "The student got failed the exam with"+str(score)+"marks"

@app.route('/results/<int:marks>')
def result(marks):
    results = ""
    if marks < 40:
        results = "fail"
    else:
        results = "success"
    return redirect(url_for(results,score= marks))


@app.route('/submit',methods=['GET','POST'])
def submit():
    if request.method == 'POST':
        science = float(request.form['science'])
        math = float(request.form['maths'])
        total_marks = science + math
    return redirect(url_for('success',score=total_marks))



@app.route('/start',methods=['GET','POST'])
def start():
    if request.method == 'POST':
        girl_name = request.form['girlname']
        boy_name = request.form['boyname']
        return f"{girl_name} loves {boy_name}"
    return render_template('form1.html')


if __name__ == '__main__':
    app.run(debug=True)
