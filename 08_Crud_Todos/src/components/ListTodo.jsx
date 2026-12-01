import React from 'react'

const ListTodo = ({todos,handledelete,handleEdit}) => {
  return (
    <div>
      <h2>My Todo List</h2>
      <table border={1}>
        <thead>
            <tr>
                
                <th>Src</th>
                <th>Task</th>
                <th>Description</th>
                <th colSpan={2}>Action</th>
            </tr>
        </thead>
        <tbody>
          {todos.map((t,index)=>(
            <tr key={t.id}>
              <td>{index+1}</td>
              <td>{t.task}</td>
              <td>{t.description}</td>
              <td><button onClick={()=>handledelete(t.id)}>delete</button></td>
              <td><button onClick={()=>handleEdit(t.id)}>Edit</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ListTodo
