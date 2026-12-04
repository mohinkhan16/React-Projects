import NavbarComponents from "../components/ui/Navbar";
import {Outlet} from 'react-router-dom';

const MainLayout =()=>{
    return(
        <>
        <NavbarComponents/>
        <Outlet/>
        </>
    )
}

export default MainLayout;