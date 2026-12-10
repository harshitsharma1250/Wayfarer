import { useContext, useState } from "react"  
import { UserContext } from "../context/UserContext"
import { Navigate} from 'react-router-dom'
import { useParams } from "react-router-dom"
import PlacesPage from "./PlacesPage"
import AccountNav from "./AccountNav"
const Account = () => {
  const {user, ready} = useContext(UserContext)
  const [redirect, setRedirect] = useState(null)
  
  let {subpage} = useParams() ;
  
  if(ready && !user && !redirect){
    return <Navigate to= {"/login"} />  
  }
  if(!ready){
    return 'Loading...'
  }
  
  if(subpage === undefined){
    subpage = "profile"
  }

  if(redirect){
    return <Navigate to={'/'}/>
  }

  console.log(subpage)

  return (
    <div>
     <AccountNav />
      {subpage === 'profile' && (
        <div className="text-center max-w-lg mx-auto mb-8">
          Demo mode — signed in as {user.name}
        </div>
      )}
      {
        subpage== 'places'&&(
          <PlacesPage/>
        )
      }
    </div>
  )
}

export default Account