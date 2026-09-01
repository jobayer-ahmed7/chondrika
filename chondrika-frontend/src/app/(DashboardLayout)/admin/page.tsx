import { authOptions } from "@/utils/authOptions"
import { getServerSession } from "next-auth"

const AdminDashboardPage = async () => {

    const session = await getServerSession(authOptions)

    console.log(session)

  return (
    <div>
        <h1>Admin Dashboard</h1>
        {session?.user?.name}
    </div>
  )
}

export default AdminDashboardPage