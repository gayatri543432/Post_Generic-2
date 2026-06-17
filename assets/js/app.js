const cl=console.log;

const postForm=document.getElementById('postForm')
const titleControl=document.getElementById('title')
const bodyControl=document.getElementById('body')
const userIdControl=document.getElementById('userId')
const addBtn=document.getElementById('addBtn')
const updateBtn=document.getElementById('updateBtn')
const postContainer=document.getElementById('postContainer')
const spinner=document.getElementById('spinner')

let postsArr=[];

let BASE_URL=`https://jsonplaceholder.typicode.com`
let POST_URL=`${BASE_URL}/posts`


function snackBar(msg,i){
    Swal.fire({
        title:msg,
        icon:i,
        timer:3000
    })
}

function tooltips(){
   
  $('[data-toggle="tooltip"]').tooltip()

}

function makeApiCall(methodName,api_url,body=null,successCb,erroCb){
    spinner.classList.remove('d-none') 
    
    body=body?JSON.stringify(body):null
    
    let xhr=new XMLHttpRequest()

    xhr.open(methodName,api_url)

    xhr.setRequestHeader(
    "Content-Type",
    "application/json; charset=UTF-8"
    );

    xhr.send(body)

    xhr.onload=function(){
        if(xhr.status>=200 && xhr.status<=299){
            let res=JSON.parse(xhr.response)
            if(methodName==='GET' && Array.isArray(res)){
                successCb(res.reverse())
            }else if(methodName==='POST'){
                let obj={...JSON.parse(body),id:res.id}
                successCb(obj)
            }else if(methodName==='GET'){
                successCb(res)
            }else if(methodName==='PATCH' || methodName==='PUT'){
                successCb(res)
            }
            else{
                successCb()
            }
        }else{
                erroCb(xhr)
            }
        spinner.classList.add('d-none')
    }

    xhr.onerror=function(){
        spinner.classList.add('d-none')
        erroCb(xhr)
    }
}

function createPost(arr){
    let res='';
    arr.forEach(p=>{
        res+= ` <div class="col-md-3 mb-3" id="${p.id}">
                <div class="card h-100">
                    <div class="card-header" data-toggle="tooltip" data-placement="top" title="${p.title}">
                        <h3>${p.title}</h3>
                    </div>
                    <div class="card-body">
                        <p>${p.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn btn-outline-primary"
                        onclick="onEdit(this)"
                        data-toggle="tooltip" data-placement="top" title="Edit Post">
                            Edit
                        </button>
                         <button class="btn btn-outline-danger"
                         onclick="onRemove(this)"
                         data-toggle="tooltip" data-placement="top" title="Remove Post">
                            Delete
                        </button>
                    </div>
                </div>
            </div>`
    })
    postContainer.innerHTML=res;
    tooltips()
}

makeApiCall('GET',POST_URL,null,createPost,snackBar)

function onSubmitPost(ele){
    ele.preventDefault()
    let Post_obj={
        title:titleControl.value,
        body:bodyControl.value,
        userId:userIdControl.value
    }

    makeApiCall('POST',POST_URL,Post_obj,singlePostCl,snackBar)
}

function singlePostCl(res){
    let card=document.createElement('div')
    card.className='col-md-3 mb-3'
    card.id=res.id;
    card.innerHTML=`<div class="card h-100">
                    <div class="card-header" data-toggle="tooltip" data-placement="top" title="${res.title}">
                        <h3>${res.title}</h3>
                    </div>
                    <div class="card-body">
                        <p>${res.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn btn-outline-primary"
                        onclick="onEdit(this)"
                        data-toggle="tooltip" data-placement="top" title="Edit Post">
                            Edit
                        </button>
                         <button class="btn btn-outline-danger"
                         onclick="onRemove(this)"
                         data-toggle="tooltip" data-placement="top" title="Remove Post">
                            Delete
                        </button>
                    </div>
                </div>`

        postContainer.prepend(card)

        postForm.reset()
        tooltips()
        snackBar(`New Post with Id ${res.id} is created..`,'success')
}

function onRemove(ele){

            Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
        }).then((result) => {
        if (result.isConfirmed) {
                    let REMOVE_ID=ele.closest('.col-md-3').id
                    localStorage.setItem('REMOVE_ID',REMOVE_ID)
                    let remove_url=`${BASE_URL}/posts/${REMOVE_ID}`

                    makeApiCall('DELETE',remove_url,null,removeCb,snackBar)
        }

        });

}

function removeCb(res){
   let REMOVE_ID= localStorage.getItem('REMOVE_ID')
    document.getElementById(REMOVE_ID).remove()
    snackBar(`The Post with Id ${REMOVE_ID} is Remove successfully`,'success')
}

function onEdit(ele){
    let EDIT_ID=ele.closest('.col-md-3').id
    localStorage.setItem('EDIT_ID',EDIT_ID)
    let EDIT_URL=`${BASE_URL}/posts/${EDIT_ID}`

    makeApiCall('GET',EDIT_URL,null,editCb,snackBar)
}

function editCb(res){
    titleControl.value=res.title;
    bodyControl.value=res.body;
    userIdControl.value=res.userId;

    postForm.scrollIntoView({
        behavior:'smooth',
        block:'center'
    })
    addBtn.classList.add('d-none')
    updateBtn.classList.remove('d-none')

}

function onUpdate(){
    let UPDATE_ID=localStorage.getItem('EDIT_ID')
    let UPDATE_URL=`${BASE_URL}/posts/${UPDATE_ID}`
    let update_obj={
        title:titleControl.value,
        body:bodyControl.value,
        userId:userIdControl.value
    }

    makeApiCall('PATCH',UPDATE_URL,update_obj,updateCb,snackBar)
}

function updateCb(res){
     let UPDATE_ID = localStorage.getItem('EDIT_ID');

    let col = document.getElementById(UPDATE_ID);

    col.querySelector('.card-header h3').innerHTML=res.title;
    col.querySelector('.card-body p').innerHTML=res.body

    col.scrollIntoView({
        behavior:'smooth',
        block:'center'
    })

    let header = col.querySelector('.card-header');

    $(header).tooltip('dispose');

    header.setAttribute('title', res.title);

    $(header).tooltip(); 

    postForm.reset();
    addBtn.classList.remove('d-none')
    updateBtn.classList.add('d-none')

    snackBar(`The Post with Id ${res.id} is Updated Successfully..`,'success')

}
postForm.addEventListener('submit',onSubmitPost)
updateBtn.addEventListener('click',onUpdate)