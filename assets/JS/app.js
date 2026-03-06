let cl = console.log;

const postcontainer = document.getElementById('postcontainer');
const postform = document.getElementById('postform');
const title = document.getElementById('title');
const body = document.getElementById('body');
const userId = document.getElementById('userId');
const spinner = document.getElementById('spinner');
const btnaddpost = document.getElementById('btnaddpost');
const btnUpdatepost = document.getElementById('btnUpdatepost');


let BASE_URL = 'https://jsonplaceholder.typicode.com'
let post_url = `${BASE_URL}/posts`

function snakbar(msg, icon) {
    Swal.fire({
        text: msg,
        icon: icon,
        timer: 2000
    });
}

function togglespinner() {
    spinner.classList.toggle('d-none')
}

//READ

function crateposts(arr) {
    let result = ``;

    for (let i = arr.length - 1; i >= 0; i--) {
        result += `
            <div class="col-md-4 mb-3" id = "${arr[i].id}">
                <div class="card">
                    <div class="card-header">
                        <h4>${arr[i].title}</h4>
                    </div>
                    <div class="card-body">
                        <p>${arr[i].body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick = "onEdit(this)" type="button" class="btn btn-outline-primary btn-sm">Edit</button>
                        <button onclick = "onRemove(this)" type="button" class="btn btn-outline-danger btn-sm">Remove</button>
                    </div>
                </div>
            </div>
        `
    }
    postcontainer.innerHTML = result;
}

function fetchposts() {
    let xhr = new XMLHttpRequest()
    togglespinner()

    xhr.open('GET', post_url, true)

    xhr.send()

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let postarr = JSON.parse(xhr.response)
            crateposts(postarr);
            togglespinner()
        }
        else {
            cl('something went wrong')
        }
    }
}

//CREATE

function onpostsubmit(eve) {
    eve.preventDefault();

    let obj = {
        userId: userId.value,
        title: title.value,
        body: body.value
    }

    let xhr = new XMLHttpRequest()
    togglespinner()

    xhr.open('POST', post_url, true)

    xhr.send(JSON.stringify(obj))

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)

            let card = document.createElement('div');
            card.className = `col-md-4 mb-3`
            card.id = res.id;
            card.innerHTML = `
                <div class="card">
                    <div class="card-header">
                        <h4>${obj.title}</h4>
                    </div>
                    <div class="card-body">
                        <p>${obj.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick = "onEdit(this)" type="button" class="btn btn-outline-primary btn-sm">Edit</button>
                        <button onclick = "onRemove(this)" type="button" class="btn btn-outline-danger btn-sm">Remove</button>
                    </div>
                </div>
            `

            postcontainer.prepend(card)
            postform.reset()
            togglespinner()
            snakbar(`the post with id ${res.id} is added successfully...`, 'success')
        }
    }
}

//EDIT 
function onEdit(eve) {
    let EDIT_ID = eve.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID', EDIT_ID)

    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}`
    let xhr = new XMLHttpRequest()
    togglespinner()
    xhr.open('GET', EDIT_URL, true)
    xhr.send(null)

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let EDIT_OBJ = JSON.parse(xhr.response)

            title.value = EDIT_OBJ.title
            body.value = EDIT_OBJ.body
            userId.value = EDIT_OBJ.userId

            btnaddpost.classList.add('d-none')
            btnUpdatepost.classList.remove('d-none')
            togglespinner()
        }
    }
}

//Update
function onpostupdate(eve) {
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    localStorage.removeItem('EDIT_ID')

    let updated_obj = {
        userId: userId.value,
        title: title.value,
        body: body.value,
        id: UPDATE_ID
    }

    let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}`

    let xhr = new XMLHttpRequest()
    togglespinner()

    xhr.open('PATCH', UPDATE_URL, true)

    xhr.send(JSON.stringify(updated_obj))

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = xhr.response
            cl(res)

            let card = document.getElementById(UPDATE_ID);

            let title = card.querySelector('.card-header h4')
            title.innerText = updated_obj.title

            let body = card.querySelector('.card-body p')
            body.innerText = updated_obj.body

            postform.reset()
            togglespinner()
            snakbar(`the post with id ${updated_obj.id} is Updated successfully...`, "success")
        }
    }
}

//REMOVE
function onRemove(eve) {
    let remove_id = eve.closest('.col-md-4').id
    Swal.fire({
        title: "Are you sure?",
        text: "do you want to delete this post...",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        cl(result)
        if (result.isConfirmed) {
            let remove_url = `${BASE_URL}/posts/${remove_id}`

            let xhr = new XMLHttpRequest()
            togglespinner()
            xhr.open('DELETE', remove_url, true)
            xhr.send(null)
            xhr.onload = function(){
                if(xhr.status >= 200 && xhr.status <= 299){
                    let res = xhr.response;
                    cl(res);

                    eve.closest('.col-md-4').remove();

                    togglespinner()
                    snakbar(`the post with id ${remove_id.id} is Remove successfully...`, "error")
                }
            }
        }
    });
}


fetchposts()
postform.addEventListener('submit', onpostsubmit)
btnUpdatepost.addEventListener('click', onpostupdate)