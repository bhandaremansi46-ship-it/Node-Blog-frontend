const c1 = console.log
const BlogTitlecontrol = document.getElementById('BlogTitle')
const BlogDescription = document.getElementById('BlogDescription')
const blogContainer = document.getElementById('blogContainer')
const BlogForm = document.getElementById('BlogForm')
const AddBlogBtn = document.getElementById('AddBlogBtn')
const UpdateBlogBtn = document.getElementById('UpdateBlogBtn')
const spinner = document.getElementById("spinner");

const BASE_URL = `${import.meta.env.VITE_API_URL}/blogs`;
let blogArray=[]

function snackbar(msg,icon){
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}
spinner.classList.remove("d-none");

fetch(`${BASE_URL}`,{
     method : 'GET',
     body : null 
})
.then(response => response.json())
.then(res =>{
    

    blogArray = res.data;
    blogArray.forEach(blog => {
        let blogcard = document.createElement('div')
    blogcard.classList.add('col-md-4','mb-4', 'blog-card')
    blogcard.dataset.id = blog.id;
    blogcard.innerHTML = `
    
    <div class="card shadow-sm h-100">

        <div class="card-body">

            <h5>${blog.title}</h5>

            <p class="card-text text-muted">
                ${blog.content}
            </p>
        </div>
        <div class="card-footer d-flex justify-content-between">

             <button onclick="editBlog(${blog.id})"  class="btn btn-primary edit-btn" data-id="${blog.id}">Edit</button>
             <button  onclick="deleteBlog(${blog.id})"  class="btn btn-danger delete-btn" data-id="${blog.id}">Delete</button>
            
        </div>



    </div>
    
    `
    blogContainer.prepend(blogcard)
        
    })

})
.catch(err=>{
    snackbar(err.message,"error");
})
.finally(()=>{
    spinner.classList.add("d-none");
});

function editBlog(id){
    let blog = blogArray.find(blog => blog.id == id)
    localStorage.setItem('EDIT_ID',id)
    BlogTitlecontrol.value = blog.title
    BlogDescription.value = blog.content
    AddBlogBtn.classList.add('d-none')
    UpdateBlogBtn.classList.remove('d-none')

}

function deleteBlog(id){
    let remove_id = id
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
      fetch(`${BASE_URL}/${remove_id}`,{
     method : "DELETE",
   
})
.then((res)=>{
    if(!res.ok) {
        throw new Error("Delete Failed")
    }
    return res.json()
})
.then(()=>{
    document.querySelector(`[data-id="${remove_id}"]`).remove();
    blogArray = blogArray.filter(blog => blog.id != remove_id)
    snackbar('The Blog is Deleted Successfully !!','success')
})
.catch((err)=>{
    snackbar(err)

})
.finally(()=>{
    spinner.classList.add('d-none')
})
    
  }


});
}


BlogForm.addEventListener('submit', (event)=>{
    event.preventDefault()
    const blog ={
        title : BlogTitlecontrol.value,
        content: BlogDescription.value,
    }
    spinner.classList.remove("d-none");
   
fetch(`${BASE_URL}`,{
     method : "POST",
     headers : {
        'Content-Type': 'application/json'
     },
     body : JSON.stringify(blog)
})
.then(response => response.json())
.then(data =>{
    
    let blogcard = document.createElement('div')
    blogcard.classList.add('col-md-4','mb-4', 'blog-card')
    blogcard.dataset.id = data.data.id;
    blogcard.innerHTML = `
    
    <div class="card shadow-sm h-100">

        <div class="card-body">

            <h5>${data.data.title}</h5>

            <p class="card-text text-muted">
                ${data.data.content}
            </p>
        </div>
               <div class="card-footer d-flex justify-content-between">

        <button onclick="editBlog(${data.data.id})"
            class="btn btn-primary edit-btn"
            data-id="${data.data.id}">
            Edit
        </button>

        <button onclick="deleteBlog(${data.data.id})"
            class="btn btn-danger delete-btn"
            data-id="${data.data.id}">
            Delete
        </button>

    </div>


    </div>
    
    `
    blogContainer.prepend(blogcard)
   blogArray.unshift(data.data)
   BlogForm.reset();

snackbar("Blog Added Successfully","success");
})
.catch(err=>{
    snackbar(err.message,"error");
})
.finally(()=>{
    spinner.classList.add("d-none");
})
})




UpdateBlogBtn.addEventListener('click',(event)=>{

    let UPDATE_ID = localStorage.getItem('EDIT_ID');
    let updated_blog ={
        title:BlogTitlecontrol.value,
        content:BlogDescription.value,

    }
 spinner.classList.remove("d-none");
    fetch(`${BASE_URL}/${UPDATE_ID}`,{
     method : "PATCH",
     headers : {
        'Content-Type': 'application/json'
     },
     body : JSON.stringify(updated_blog)
})
.then(response =>{

    if(!response.ok){
        throw new Error('Network response was not ok');
    }else{
        return response.json()
    
    }
})

.then(data => {

    let index = blogArray.findIndex(blog => blog.id == UPDATE_ID);
    if(index !== -1){
        blogArray[index] = data.data;
    }
    let card = document.querySelector(`[data-id="${UPDATE_ID}"]`)
    
    if(card){
        card.querySelector("h5").textContent = data.data.title;

        card.querySelector(".card-text").textContent = data.data.content;
    }
    BlogForm.reset();
    UpdateBlogBtn.classList.add("d-none");
    AddBlogBtn.classList.remove("d-none");

    localStorage.removeItem("EDIT_ID");

    snackbar("Blog Updated Successfully","success");

})
.catch(err=>{
    snackbar(err)
})
.finally(()=>{
    spinner.classList.add('d-none')
})
})