from flask import Flask , jsonify ,request

people = [
{"id":1 , 'name':"Rudra", 'age':28},
{"id":2 , 'name':"nikitha", 'age':26}]


app = Flask(__name__)


@app.route('/')
def login():
    return 'Welcome to the wedding of Chandu and Nikitha'

#get method request
@app.route('/people')
def people_list():
    return jsonify(people)

#Retrieve a specific person from the people
@app.route('/people/<int:id>',methods=['GET'])
def get_person(id):
    item = [x for x in people if x['id'] == id]
    if item != None:
        return jsonify(item)
    return jsonify({"error":'item not found'})


#post request method
@app.route('/add_people',methods=['POST'])
def put_person():
    if not request.json or not 'name' in request.json:
        return jsonify({"error":'item not found'})
    new_name = {"id":people[-1]['id']+1 if people else 1,
                "name":request.json['name'],
                "age":request.json['age']}
    people.append(new_name)
    return jsonify(people)

#PUT method to update the exiting json
#next((item for item in people if item['id']==id),None) - gets the first matching item, if not present return the deafult value
@app.route('/update_person/<int:id>',methods=['PUT'])
def update_person_age(id):
    person_exist = next((item for item in people if item['id']==id),None)
    if not person_exist:
        return jsonify({"error":'item not found'})
    person_exist['age'] = request.json['age']
    return jsonify(person_exist)


#delete an peron from the list
@app.route('/people/<int:id>',methods=['DELETE'])
def delete_person(id):
    global people
    person_exist = next((item for item in people if item['id'] == id), None)
    if not person_exist:
        return jsonify({"error": 'person not found'})
    people = [item for item in people if item['id'] != id]
    return jsonify(people)










if __name__ == '__main__':
    app.run(debug=True)








