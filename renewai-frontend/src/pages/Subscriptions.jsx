import {
 useEffect,
 useMemo,
 useState,
} from "react"


import {
 useNavigate,
} from "react-router-dom"


import {
 Plus,
 Search,
 Filter,
 CreditCard,
 Wallet,
 CalendarClock,
 TrendingUp,
 MoreHorizontal,
 Edit3,
 Trash2,
 X,
 Save,
 Link,
 Music2,
 Film,
 Cloud,
 Package,
 CheckCircle2,
 Loader2,
 BrainCircuit,
} from "lucide-react"




// ============================================
// API
// ============================================


const API_URL =
 "http://localhost:5001/api/subscriptions"




// ============================================
// INITIAL FORM DATA
// ============================================


const initialFormData = {
 name: "",
 plan: "",
 category: "Entertainment",
 amount: "",
 billingCycle: "Monthly",
 renewalDate: "",
 status: "Active",
 autoRenew: true,
}




// ============================================
// CONNECT SERVICE OPTIONS
// ============================================


const serviceOptions = [
 {
      name: "Spotify",
      description:
       "Connect your music subscription",
      icon: Music2,
 },
 {
      name: "Netflix",
      description:
       "Connect your entertainment account",
      icon: Film,
 },
 {
      name: "Google",
      description:
       "Connect storage and Google services",
      icon: Cloud,
 },
 {
      name: "Amazon Prime",
      description:
       "Connect your Prime membership",
      icon: Package,
 },
]




function Subscriptions() {


 const navigate = useNavigate()




 // ============================================
 // STATE
 // ============================================


 const [
      subscriptions,
      setSubscriptions,
 ] = useState([])


 const [
      loading,
      setLoading,
 ] = useState(true)
const [
    searchQuery,
    setSearchQuery,
] = useState("")


const [
    selectedCategory,
    setSelectedCategory,
] = useState(
    "All categories"
)


const [
    isManualModalOpen,
    setIsManualModalOpen,
] = useState(false)


const [
    isConnectModalOpen,
    setIsConnectModalOpen,
] = useState(false)


const [
    editingSubscription,
    setEditingSubscription,
] = useState(null)


const [
    formData,
    setFormData,
] = useState(
    initialFormData
)


const [
    openMenuId,
    setOpenMenuId,
] = useState(null)


const [
    connectingService,
    setConnectingService,
] = useState(null)


const [
    toast,
    setToast,
] = useState(null)




// ============================================
// AUTH HEADERS
// ============================================


const getAuthHeaders = () => {


    const token =
        localStorage.getItem("token")


    if (!token) {
        return null
    }


    return {
        Authorization:
          `Bearer ${token}`,
    }
}




// ============================================
// TOAST
// ============================================


const showToast = (
    message,
    type = "success"
) => {


    setToast({
        message,
        type,
    })


    setTimeout(() => {
        setToast(null)
    }, 3500)
}
// ============================================
// FETCH SUBSCRIPTIONS
// ============================================


const fetchSubscriptions =
  async () => {


   try {


     setLoading(true)


     const authHeaders =
         getAuthHeaders()


     if (!authHeaders) {
         navigate("/")
         return
     }


     const response =
         await fetch(
             API_URL,
             {
                 headers:
                   authHeaders,
             }
         )


     const result =
         await response.json()


     if (
         !response.ok ||
         !result.success
     ) {
         throw new Error(
             result.message ||
                 "Failed to fetch subscriptions"
         )
     }


     // IMPORTANT:
     // Backend should return data


     setSubscriptions(
              result.data ||
              result.subscriptions ||
              []
          )


      } catch (error) {


          console.error(
              "Fetch subscriptions error:",
              error
          )


          showToast(
              error.message ||
                "Unable to load subscriptions",
              "error"
          )


      } finally {


          setLoading(false)


      }


  }




// ============================================
// LOAD SUBSCRIPTIONS
// ============================================


useEffect(() => {


  fetchSubscriptions()


}, [])




// ============================================
// FORMAT DATE
// ============================================


const formatDate = (
  date
) => {


  if (!date) {
        return "—"
    }


    const parsedDate =
        new Date(date)


    return parsedDate.toLocaleDateString(
        "en-IN",
        {
             day: "numeric",
             month: "short",
             year: "numeric",
        }
    )
}




// ============================================
// DAYS LEFT
// ============================================


const getDaysLeft = (
    date
) => {


    if (!date) {
        return "No date"
    }


    const today =
        new Date()


    const renewal =
        new Date(date)


    today.setHours(
        0,
        0,
        0,
        0
    )


    renewal.setHours(
        0,
        0,
        0,
        0
    )


    const difference =
        renewal - today


    const days =
        Math.ceil(
             difference /
               (
                   1000 *
                   60 *
                   60 *
                   24
               )
        )


    if (days < 0) {
        return "Expired"
    }


    if (days === 0) {
        return "Today"
    }


    if (days === 1) {
        return "Tomorrow"
    }


    return `In ${days} days`
}




// ============================================
// STATUS CLASS
// ============================================


const getStatusClass = (
    status
) => {


    const normalized =
        status?.toLowerCase()
    if (
        normalized === "active"
    ) {
        return "status-active"
    }


    if (
        normalized === "paused"
    ) {
        return "status-paused"
    }


    if (
        normalized === "cancelled"
    ) {
        return "status-cancelled"
    }


    if (
        normalized === "expired"
    ) {
        return "status-expired"
    }


    return "status-active"
}




// ============================================
// DECISION CLASS
// ============================================


const getDecisionClass = (
    decisionStatus
) => {


    const decision =
        decisionStatus || "Active"


    return decision
        .toLowerCase()
        .replace(
            /\s+/g,
            "-"
        )
}




// ============================================
// DECISION LABEL
// ============================================


const getDecisionLabel = (
    decisionStatus
) => {


    if (
        !decisionStatus ||
        decisionStatus === "Active"
    ) {
        return "Not decided"
    }


    return decisionStatus
}




// ============================================
// FORMAT CURRENCY
// ============================================


const formatCurrency = (
    amount
) => {


    return `₹${Number(
        amount || 0
    ).toLocaleString("en-IN")}`
}




// ============================================
// MONTHLY AMOUNT
// ============================================


const getMonthlyAmount = (
    subscription
) => {


    const amount =
        Number(
           subscription.amount
        ) || 0


    const cycle =
        subscription.billingCycle


    if (
        cycle === "Yearly"
    ) {
        return amount / 12
    }


    if (
        cycle === "Weekly"
    ) {
        return amount * 4.33
    }


    return amount
}




// ============================================
// FILTER SUBSCRIPTIONS
// ============================================


const filteredSubscriptions =
    subscriptions.filter(
        (subscription) => {


           const searchMatch =
             subscription.name
                 ?.toLowerCase()
                 .includes(
                     searchQuery.toLowerCase()
                 ) ||


             subscription.category
                 ?.toLowerCase()
                 .includes(
                     searchQuery.toLowerCase()
                 )


           const categoryMatch =
              selectedCategory ===
                  "All categories" ||


              subscription.category ===
                  selectedCategory


          return (
              searchMatch &&
              categoryMatch
          )
      }
  )




// ============================================
// MONTHLY SPENDING
// ============================================


const monthlySpending =
  useMemo(() => {


      return subscriptions.reduce(
          (
              total,
              subscription
          ) => {


              // Cancelled subscriptions
              // should not be counted


              if (
                  subscription.status ===
                  "Cancelled"
              ) {
                  return total
              }


              return (
                  total +
                  getMonthlyAmount(
                      subscription
                  )
              )
       },
       0
   )


  }, [subscriptions])




// ============================================
// YEARLY SPENDING
// ============================================


const yearlySpending =
  monthlySpending * 12




// ============================================
// UPCOMING RENEWAL
// ============================================


const upcomingSubscription =
  useMemo(() => {


   const validSubscriptions =
       subscriptions.filter(
            (subscription) => {


              // Don't consider cancelled
              // subscriptions


              if (
                  subscription.status ===
                  "Cancelled"
              ) {
                  return false
              }


              const days =
                  Math.ceil(
                     (
                         new Date(
                             subscription.renewalDate
                         ) -
                         new Date()
                     ) /
                         (
                           1000 *
                           60 *
                           60 *
                           24
                       )
                   )


                 return days >= 0
             }
         )


   if (
         validSubscriptions.length ===
         0
   ) {
         return null
   }


   return validSubscriptions.sort(
         (a, b) =>


             new Date(
                 a.renewalDate
             ) -


             new Date(
                 b.renewalDate
             )


   )[0]


  }, [subscriptions])




// ============================================
// FORM CHANGE
// ============================================


const handleChange = (
  event
) => {


  const {
   name,
   value,
        type,
        checked,
    } = event.target


    setFormData({
        ...formData,


        [name]:
            type === "checkbox"
               ? checked
               : value,
    })
}




// ============================================
// ADD SUBSCRIPTION
// ============================================


const handleAddManual = () => {


    setEditingSubscription(
        null
    )


    setFormData(
        initialFormData
    )


    setIsManualModalOpen(
        true
    )
}




// ============================================
// EDIT SUBSCRIPTION
// ============================================


const handleEditSubscription =
    (subscription) => {


        setEditingSubscription(
            subscription
        )
setFormData({


     name:
       subscription.name || "",


     plan:
       subscription.plan || "",


     category:
       subscription.category ||
       "Entertainment",


     amount:
       subscription.amount || "",


     billingCycle:
       subscription.billingCycle ||
       "Monthly",


     renewalDate:
       subscription.renewalDate


            ? new Date(
                 subscription.renewalDate
             )
                 .toISOString()
                 .split("T")[0]


            : "",


     status:
       subscription.status ||
       "Active",


     autoRenew:
       subscription.autoRenew ??
       true,


})


setOpenMenuId(null)


setIsManualModalOpen(
     true
      )
  }




// ============================================
// ADD / UPDATE SUBSCRIPTION
// ============================================


const handleSaveSubscription =
  async (event) => {


      event.preventDefault()


      try {


          const authHeaders =
              getAuthHeaders()


          if (!authHeaders) {
              navigate("/")
              return
          }


          const payload = {


              ...formData,


              amount:
                 Number(
                  formData.amount
                 ),


          }


          let response


          if (
              editingSubscription
          ) {


              response =
                 await fetch(
                  `${API_URL}/${editingSubscription._id}`,
                  {
              method: "PUT",


              headers: {


                   "Content-Type":
                        "application/json",


                   ...authHeaders,


              },


              body:
                   JSON.stringify(
                        payload
                   ),


          }
      )


} else {


    response =
      await fetch(
          API_URL,
          {


              method: "POST",


              headers: {


                   "Content-Type":
                        "application/json",


                   ...authHeaders,


              },


              body:
                   JSON.stringify(
                        payload
                   ),


          }
      )
}
  const result =
      await response.json()


  if (
      !response.ok ||
      !result.success
  ) {
      throw new Error(
          result.message ||
           "Unable to save subscription"
      )
  }


  // Refresh from backend
  // so AI decisions and statuses
  // remain fully synced


  await fetchSubscriptions()


  showToast(
      editingSubscription
          ? "Subscription updated successfully"
          : "Subscription added successfully"
  )


  setIsManualModalOpen(
      false
  )


  setEditingSubscription(
      null
  )


  setFormData(
      initialFormData
  )


} catch (error) {


  console.error(
      "Save subscription error:",
      error
  )
          showToast(
              error.message ||
                "Unable to save subscription",
              "error"
          )
      }
  }




// ============================================
// CONNECT SERVICE
// ============================================


const handleConnectService =
  async (serviceName) => {


      try {


          setConnectingService(
              serviceName
          )


          const authHeaders =
              getAuthHeaders()


          if (!authHeaders) {
              navigate("/")
              return
          }


          const response =
              await fetch(
                `${API_URL}/connect`,
                {


                    method: "POST",


                    headers: {


                         "Content-Type":
                           "application/json",


                         ...authHeaders,


                    },
              body:
                JSON.stringify({
                  service:
                      serviceName,
                }),


          }
      )


  const result =
      await response.json()


  if (
      !response.ok ||
      !result.success
  ) {
      throw new Error(
          result.message ||
              "Unable to connect service"
      )
  }


  await fetchSubscriptions()


  showToast(
      `${serviceName} connected successfully!`
  )


  setIsConnectModalOpen(
      false
  )


} catch (error) {


  console.error(
      "Connect service error:",
      error
  )


  showToast(
      error.message ||
          "Connection failed",
      "error"
  )
      } finally {


          setConnectingService(
              null
          )


      }
  }




// ============================================
// DELETE SUBSCRIPTION
// ============================================


const handleDeleteSubscription =
  async (id) => {


      try {


          const authHeaders =
              getAuthHeaders()


          if (!authHeaders) {
              navigate("/")
              return
          }


          const response =
              await fetch(
                  `${API_URL}/${id}`,
                  {


                      method: "DELETE",


                      headers:
                        authHeaders,


                  }
              )


          const result =
              await response.json()


          if (
              !response.ok ||
              !result.success
          ) {
              throw new Error(
                  result.message ||
                      "Unable to delete subscription"
              )
          }


          setSubscriptions(
              (previous) =>
                  previous.filter(
                      (subscription) =>
                        subscription._id !==
                        id
                  )
          )


          setOpenMenuId(null)


          showToast(
              "Subscription deleted successfully"
          )


      } catch (error) {


          console.error(
              "Delete subscription error:",
              error
          )


          showToast(
              error.message ||
                  "Unable to delete subscription",
              "error"
          )
      }
  }




// ============================================
// RENDER
// ============================================


return (
<div className="subscriptions-page">


 {/* TOAST */}


 {toast && (


      <div
          className={`subscription-toast ${toast.type}`}
      >


          {toast.type ===
               "success" && (


               <CheckCircle2
                size={19}
               />


          )}


          <span>
               {toast.message}
          </span>


      </div>


 )}




 {/* HEADER */}


 <section className="subscriptions-header">


      <div>


          <p className="page-overline">
               SUBSCRIPTION OVERVIEW
          </p>


          <h1>
               Your subscriptions
          </h1>


          <p>
               Keep track of your
        subscriptions, spending and
        upcoming renewals.
    </p>


  </div>




  <div className="subscription-header-actions">


    <button
        className="connect-service-button"
        onClick={() =>
            setIsConnectModalOpen(
                true
            )
        }
    >


        <Link size={18} />


        Connect service


    </button>




    <button
        className="add-subscription-button"
        onClick={
            handleAddManual
        }
    >


        <Plus size={18} />


        Add manually


    </button>


  </div>


</section>




{/* SUMMARY */}
<section className="subscription-summary">


  <div className="summary-card">


    <div className="summary-icon">


      <Wallet size={21} />


    </div>


    <div>


      <span>
       MONTHLY SPENDING
      </span>


      <h2>
       {formatCurrency(
             monthlySpending
       )}
      </h2>


      <p>
       Across all subscriptions
      </p>


    </div>


  </div>




  <div className="summary-card">


    <div className="summary-icon">


      <CreditCard
       size={21}
      />


    </div>


    <div>


      <span>
       ACTIVE SUBSCRIPTIONS
    </span>


    <h2>


     {
           subscriptions.filter(
             (subscription) =>
               subscription.status ===
               "Active"
           ).length
     }


    </h2>


    <p>
     Currently being tracked
    </p>


  </div>


</div>




<div className="summary-card">


  <div className="summary-icon">


    <CalendarClock
     size={21}
    />


  </div>


  <div>


    <span>
     UPCOMING RENEWAL
    </span>


    <h2>


     {upcomingSubscription


           ? getDaysLeft(
               upcomingSubscription.renewalDate
             )


           : "—"}


    </h2>


    <p>


     {upcomingSubscription


           ? `${upcomingSubscription.name} · ${formatCurrency(
                 upcomingSubscription.amount
             )}`


           : "No upcoming renewals"}


    </p>


  </div>


</div>




<div className="summary-card">


  <div className="summary-icon">


    <TrendingUp
     size={21}
    />


  </div>


  <div>


    <span>
     YEARLY SPENDING
    </span>


    <h2>
     {formatCurrency(
           yearlySpending
     )}
    </h2>
         <p>
             Estimated annual cost
         </p>


    </div>


  </div>


</section>




{/* TOOLBAR */}


<section className="subscriptions-toolbar">


  <div className="search-container">


    <Search size={18} />


    <input
         type="text"
         placeholder="Search subscriptions..."
         value={searchQuery}
         onChange={(event) =>
             setSearchQuery(
                 event.target.value
             )
         }
    />


  </div>




  <div className="filter-actions">


    <div className="filter-label">


         <Filter size={17} />


         <span>
             Filter
         </span>


    </div>
  <select
      className="category-select"
      value={
          selectedCategory
      }
      onChange={(event) =>
          setSelectedCategory(
              event.target.value
          )
      }
  >


      <option>
          All categories
      </option>


      <option>
          Entertainment
      </option>


      <option>
          Music
      </option>


      <option>
          Productivity
      </option>


      <option>
          Shopping
      </option>


      <option>
          Storage
      </option>


      <option>
          Other
      </option>


  </select>


</div>
</section>




{/* TABLE */}


<section className="subscriptions-table-card">


  <div className="subscriptions-table-header">


    <div>


      <p className="section-label">
          ALL SUBSCRIPTIONS
      </p>


      <h2>
          Subscription overview
      </h2>


    </div>




    <span className="subscription-count">


      {
          filteredSubscriptions.length
      }{" "}


      subscription


      {filteredSubscriptions.length !==
      1
          ? "s"
          : ""}


    </span>


  </div>




  <div className="subscriptions-table">




    {/* TABLE HEADER */}
<div className="subscriptions-table-head">


  <span>
   SUBSCRIPTION
  </span>


  <span>
   PRICE
  </span>


  <span>
   NEXT RENEWAL
  </span>


  <span>
   STATUS
  </span>


  <span>
   YOUR DECISION
  </span>


  <span></span>


</div>




{/* LOADING */}


{loading ? (


  <div className="subscriptions-empty-state">


   <Loader2
         size={30}
         className="loading-icon"
   />


   <p>
         Loading subscriptions...
   </p>


  </div>


) : filteredSubscriptions.length >
0 ? (




filteredSubscriptions.map(
 (subscription) => (


   <div
        className="subscription-table-row"
        key={
            subscription._id
        }
   >




        {/* SUBSCRIPTION */}


        <div className="subscription-main">


            <div className="subscription-service-icon">


             {subscription.name
                ?.charAt(0)
                .toUpperCase()}


            </div>




            <div>


             <strong>
                {
                    subscription.name
                }
             </strong>


             <span>


                {
                    subscription.plan ||
                    "Standard"
                }


                {" · "}


                {
             subscription.category
         }


    </span>


  </div>


</div>




{/* PRICE */}


<div className="subscription-table-price">


  <strong>


    {formatCurrency(
         subscription.amount
    )}


  </strong>


  <span>


    {
         subscription.billingCycle
    }


  </span>


</div>




{/* RENEWAL */}


<div className="subscription-renewal">


  <strong>


    {formatDate(
         subscription.renewalDate
    )}


  </strong>
  <span>


      {getDaysLeft(
           subscription.renewalDate
      )}


  </span>


</div>




{/* STATUS */}


<div className="subscription-status-wrapper">


  <span
      className={`subscription-status ${getStatusClass(
           subscription.status
      )}`}
  >


      {
           subscription.status
      }


  </span>


</div>




{/* AI / USER DECISION */}


<div className="subscription-decision-wrapper">


  <div>


      <div className="decision-label">


           <BrainCircuit
                size={13}
           />


           AI DECISION


      </div>
      <span
           className={`subscription-decision ${getDecisionClass(
               subscription.decisionStatus
           )}`}
      >


           {getDecisionLabel(
               subscription.decisionStatus
           )}


      </span>


  </div>


</div>




{/* MENU */}


<div className="subscription-menu-wrapper">


  <button
      className="subscription-menu-button"
      onClick={() =>
           setOpenMenuId(
               openMenuId ===
                subscription._id
                ? null
                : subscription._id
           )
      }
  >


      <MoreHorizontal
           size={21}
      />


  </button>




  {openMenuId ===
      subscription._id && (
         <div className="subscription-action-menu">


               <button
                   onClick={() =>
                       handleEditSubscription(
                           subscription
                       )
                   }
               >


                   <Edit3
                       size={16}
                   />


                   Edit subscription


               </button>




               <button
                   className="delete-subscription-option"
                   onClick={() =>
                       handleDeleteSubscription(
                           subscription._id
                       )
                   }
               >


                   <Trash2
                       size={16}
                   />


                   Delete subscription


               </button>


         </div>


        )}


      </div>


    </div>


)
         )


    ) : (


         <div className="subscriptions-empty-state">


             <CreditCard
                  size={32}
             />


             <h3>
                  No subscriptions found
             </h3>


             <p>
                  Try changing your search
                  or category filter.
             </p>


         </div>


    )}


  </div>


</section>




{/* CONNECT MODAL */}


{isConnectModalOpen && (


  <div className="subscription-modal-overlay">


    <div className="subscription-modal connect-modal">


         <div className="subscription-modal-header">


             <div>


                  <p className="section-label">
                    CONNECT SERVICES
                  </p>


                  <h2>
         Connect your accounts
     </h2>


     <p className="modal-description">


         Automatically import
         available subscription
         information from
         supported services.


     </p>


 </div>




 <button
     className="subscription-modal-close"
     onClick={() =>
         setIsConnectModalOpen(
             false
         )
     }
 >


     <X size={21} />


 </button>


</div>




<div className="connect-services-list">


 {serviceOptions.map(
     (service) => {


         const ServiceIcon =
             service.icon


         const isConnecting =
             connectingService ===
             service.name


         const isConnected =
             subscriptions.some(
                 (subscription) =>
                     subscription.connectedService ===
                     service.name
             )


         return (
<div
    className="connect-service-card"
    key={
        service.name
    }
>


    <div className="connect-service-icon">


        <ServiceIcon
             size={24}
        />


    </div>




    <div className="connect-service-info">


        <h3>
             {
                 service.name
             }
        </h3>


        <p>
             {
                 service.description
             }
        </p>


    </div>




    <button
        className="connect-now-button"
        disabled={
             connectingService !==
             null ||
             isConnected
        }
        onClick={() =>
             handleConnectService(
                 service.name
             )
        }
    >
                 {isConnecting ? (


                   <>


                       <Loader2
                         size={16}
                         className="loading-icon"
                       />


                       Connecting...


                   </>


                 ) : isConnected ? (


                   <>


                       <CheckCircle2
                         size={16}
                       />


                       Connected


                   </>


                 ) : (


                   <>


                       <Link
                         size={16}
                       />


                       Connect


                   </>


                 )}


               </button>


              </div>


          )
      }
 )}


</div>




<div className="connect-manual-note">


 <CheckCircle2
      size={18}
 />
           <span>


                You can also add
                subscriptions manually
                without connecting an
                account.


           </span>


         </div>


       </div>


     </div>


)}




{/* ADD / EDIT MODAL */}


{isManualModalOpen && (


     <div className="subscription-modal-overlay">


       <div className="subscription-modal">


         <div className="subscription-modal-header">


           <div>


                <p className="section-label">


                  {editingSubscription
                       ? "EDIT SUBSCRIPTION"
                       : "NEW SUBSCRIPTION"}


                </p>


                <h2>


                  {editingSubscription
                       ? "Update subscription"
                       : "Add subscription"}


                </h2>
    </div>




    <button
        className="subscription-modal-close"
        onClick={() =>
            setIsManualModalOpen(
                false
            )
        }
    >


        <X size={20} />


    </button>


</div>




<form
    onSubmit={
        handleSaveSubscription
    }
>


    <div className="subscription-form-grid">




        <div className="subscription-form-group">


            <label>
                Subscription name
            </label>


            <input
                type="text"
                name="name"
                value={
                    formData.name
                }
                onChange={
                    handleChange
                }
                placeholder="e.g. Netflix"
       required
  />


</div>




<div className="subscription-form-group">


  <label>
       Plan
  </label>


  <input
       type="text"
       name="plan"
       value={
           formData.plan
       }
       onChange={
           handleChange
       }
       placeholder="e.g. Premium"
  />


</div>




<div className="subscription-form-group">


  <label>
       Category
  </label>


  <select
       name="category"
       value={
           formData.category
       }
       onChange={
           handleChange
       }
  >


       <option>
           Entertainment
    </option>


    <option>
        Music
    </option>


    <option>
        Productivity
    </option>


    <option>
        Shopping
    </option>


    <option>
        Storage
    </option>


    <option>
        Other
    </option>


  </select>


</div>




<div className="subscription-form-group">


  <label>
    Price (₹)
  </label>


  <input
    type="number"
    name="amount"
    value={
        formData.amount
    }
    onChange={
        handleChange
    }
    placeholder="e.g. 499"
    min="0"
    required
  />


</div>




<div className="subscription-form-group">


  <label>
       Billing cycle
  </label>


  <select
       name="billingCycle"
       value={
           formData.billingCycle
       }
       onChange={
           handleChange
       }
  >


       <option>
           Monthly
       </option>


       <option>
           Yearly
       </option>


       <option>
           Weekly
       </option>


  </select>


</div>




<div className="subscription-form-group">


  <label>
       Next renewal
  </label>


  <input
       type="date"
       name="renewalDate"
       value={
           formData.renewalDate
       }
       onChange={
           handleChange
       }
       required
  />


</div>




<div className="subscription-form-group subscription-form-full">


  <label>
       Status
  </label>


  <select
       name="status"
       value={
           formData.status
       }
       onChange={
           handleChange
       }
  >


       <option>
           Active
       </option>


       <option>
           Paused
       </option>


       <option>
           Cancelled
       </option>


       <option>
           Expired
       </option>
               </select>


           </div>


     </div>




     <div className="subscription-modal-actions">


           <button
               type="button"
               className="subscription-cancel-button"
               onClick={() =>
                   setIsManualModalOpen(
                       false
                   )
               }
           >


               Cancel


           </button>




           <button
               type="submit"
               className="subscription-save-button"
           >


               <Save size={17} />


               {editingSubscription
                   ? "Save changes"
                   : "Add subscription"}


           </button>


     </div>


    </form>


  </div>


</div>
         )}


        </div>


    )
}


export default Subscriptions