import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"


import {
 TrendingUp,
 TrendingDown,
 Wallet,
 CalendarDays,
 PieChart,
 ArrowUpRight,
 ChevronDown,
} from "lucide-react"


function Analytics() {
 const navigate = useNavigate()


 const SUBSCRIPTIONS_API =
     "http://localhost:5001/api/subscriptions"


 const HISTORY_API =
     "http://localhost:5001/api/subscription-history"


 const [selectedPeriod, setSelectedPeriod] =
     useState("6")


 const [subscriptions, setSubscriptions] =
     useState([])


 const [history, setHistory] =
     useState([])
const [loading, setLoading] =
  useState(true)


const [error, setError] =
  useState("")


/* --------------------------------
   FETCH USER-SPECIFIC BACKEND DATA
-------------------------------- */


useEffect(() => {
  const fetchAnalyticsData = async () => {
    try {
      setLoading(true)
      setError("")


      const token =
           localStorage.getItem("token")


      if (!token) {
           navigate("/")
           return
      }


      const headers = {
           Authorization: `Bearer ${token}`,
      }


      const [
           subscriptionsResponse,
           historyResponse,
      ] = await Promise.all([
           fetch(
                SUBSCRIPTIONS_API,
                { headers }
           ),


           fetch(
                HISTORY_API,
                { headers }
           ),
      ])


      const subscriptionsResult =
           await subscriptionsResponse.json()
        const historyResult =
            await historyResponse.json()


        if (
            !subscriptionsResponse.ok ||
            !subscriptionsResult.success
        ) {
            throw new Error(
                subscriptionsResult.message ||
                 "Unable to load subscriptions"
            )
        }


        if (
            !historyResponse.ok ||
            !historyResult.success
        ) {
            throw new Error(
                historyResult.message ||
                 "Unable to load subscription history"
            )
        }


        const subscriptionData =
            subscriptionsResult.data ||
            subscriptionsResult.subscriptions ||
            []


        const historyData =
            historyResult.data ||
            historyResult.history ||
            []


        setSubscriptions(
            subscriptionData
        )


        // Older subscriptions may not have a history record yet.
        // Use the subscription records as a safe fallback so Analytics
        // does not appear empty until history is initialized.
        if (historyData.length > 0) {
            setHistory(historyData)
        } else {
            setHistory(
                subscriptionData.map(
                    (subscription) => ({
                        subscription: subscription._id,
                        name: subscription.name,
                        category: subscription.category || "Other",
                        amount: Number(subscription.amount || 0),
                        billingCycle:
                            subscription.billingCycle || "Monthly",
                        paymentDate:
                            subscription.createdAt || new Date().toISOString(),
                    })
                )
            )
        }
    } catch (error) {
        console.error(
            "Error fetching analytics:",
            error
        )


        setError(
            error.message ||
                "Unable to load analytics data."
        )
    } finally {
        setLoading(false)
    }
}
    fetchAnalyticsData()
}, [navigate])


/* --------------------------------
     FORMAT CURRENCY
-------------------------------- */


const formatCurrency = (amount) => {
    return `₹${Number(
      amount || 0
    ).toLocaleString("en-IN")}`
}


/* --------------------------------
     GET MONTHS FOR SELECTED PERIOD
-------------------------------- */


const getMonthsForPeriod = (
    numberOfMonths
) => {
    const months = []


    const today = new Date()


    for (
      let index =
          numberOfMonths - 1;
      index >= 0;
      index--
    ) {
      const date = new Date(
          today.getFullYear(),
          today.getMonth() - index,
          1
      )


      months.push({
          name: date.toLocaleString(
               "en-US",
               {
                   month: "short",
               }
          ),
             month:
               date.getMonth(),


             year:
               date.getFullYear(),


             value: 0,
        })
    }


    return months
}


/* --------------------------------
        BUILD SPENDING TREND
        FROM USER HISTORY
-------------------------------- */


const currentData = useMemo(() => {
    const numberOfMonths =
        Number(selectedPeriod)


    const months =
        getMonthsForPeriod(
             numberOfMonths
        )


    history.forEach(
        (record) => {
             const paymentDate =
               new Date(
                   record.paymentDate
               )


             const month =
               paymentDate.getMonth()


             const year =
               paymentDate.getFullYear()


             const matchingMonth =
               months.find(
                   (item) =>
                     item.month === month &&
                     item.year === year
                 )


             if (matchingMonth) {
                 matchingMonth.value +=
                     Number(
                         record.amount || 0
                     )
             }
         }
     )


     const total =
         months.reduce(
             (sum, month) =>
                 sum + month.value,
             0
         )


     const average =
         numberOfMonths > 0
             ? Math.round(
                     total /
                         numberOfMonths
                 )
             : 0


     return {
         months,
         total,
         average,
     }
}, [
     selectedPeriod,
     history,
])


/* --------------------------------
         CURRENT MONTHLY SPENDING
-------------------------------- */


const monthlySpending =
     subscriptions.reduce(
         (
             total,
             subscription
      ) => {
           const amount =
               Number(
                   subscription.amount || 0
               )


           if (
               subscription.billingCycle ===
               "Yearly"
           ) {
               return (
                   total +
                   amount / 12
               )
           }


           if (
               subscription.billingCycle ===
               "Weekly"
           ) {
               return (
                   total +
                   amount * 4.33
               )
           }


           return (
               total + amount
           )
      },
      0
  )


/* --------------------------------
      CATEGORY BREAKDOWN
      FROM USER HISTORY
-------------------------------- */


const categoryData = useMemo(() => {
  const categoryTotals = {}


  history.forEach(
      (record) => {
           const category =
               record.category ||
            "Other"


        categoryTotals[
            category
        ] =
            (categoryTotals[
                category
            ] || 0) +
            Number(
                record.amount || 0
            )
    }
)


const total =
    Object.values(
        categoryTotals
    ).reduce(
        (sum, amount) =>
            sum + amount,
        0
    )


const categoryClassMap = {
    Entertainment:
        "entertainment",


    Productivity:
        "productivity",


    Shopping:
        "shopping",


    Music:
        "music",


    Storage:
        "storage",


    Other:
        "other",
}


return Object.entries(
    categoryTotals
  )
      .map(
          ([name, amount]) => ({
               name,


               amount,


               percentage:
                 total > 0
                  ? Math.round(
                           (amount /
                            total) *
                            100
                       )
                  : 0,


               className:
                 categoryClassMap[
                  name
                 ] || "other",
          })
      )
      .sort(
          (a, b) =>
               b.amount - a.amount
      )
}, [history])


/* --------------------------------
      TOP CATEGORY
-------------------------------- */


const topCategory =
  categoryData.length > 0
      ? categoryData[0]
      : {
               name: "No data",
               amount: 0,
          }


/* --------------------------------
      MOST EXPENSIVE SUBSCRIPTIONS
-------------------------------- */


const expensiveSubscriptions =
    [...subscriptions]
        .sort(
            (a, b) =>
              Number(
                   b.amount || 0
              ) -
              Number(
                   a.amount || 0
              )
        )
        .slice(0, 3)


/* --------------------------------
        CHART MAX VALUE
-------------------------------- */


const maxValue = Math.max(
    ...currentData.months.map(
        (month) => month.value
    ),
    1
)


/* --------------------------------
        POTENTIAL SAVINGS


        TEMPORARY LOGIC:
        20% OF YEARLY SPENDING


        Gemini/AI will replace this later.
-------------------------------- */


const potentialSavings =
    Math.round(
        monthlySpending *
            12 *
            0.2
    )


/* --------------------------------
        LOADING
-------------------------------- */


if (loading) {
    return (
        <div className="analytics-page">
          <div className="analytics-loading">
            Loading analytics...
          </div>
        </div>
    )
}


return (
    <div className="analytics-page">


        {/* PAGE HEADER */}


        <section className="analytics-header">


          <div>


            <p className="page-overline">
                 SPENDING ANALYTICS
            </p>


            <h1>
                 Understand your{" "}
                 <span>
                  spending
                 </span>
            </h1>


            <p>
                 Track your subscription
                 expenses and discover where
                 your money goes.
            </p>


          </div>


          {/* PERIOD SELECTOR */}


          <div className="analytics-period-wrapper">


            <CalendarDays size={17} />


            <select
                 className="analytics-period-select"
                 value={selectedPeriod}
            onChange={(event) =>
                setSelectedPeriod(
                    event.target.value
                )
            }
       >


            <option value="3">
                Last 3 months
            </option>


            <option value="6">
                Last 6 months
            </option>


            <option value="12">
                Last 12 months
            </option>


       </select>


       <ChevronDown size={16} />


     </div>


</section>


{error && (
     <p className="analytics-error">
       {error}
     </p>
)}


{/* SUMMARY */}


<section className="analytics-summary">


     {/* TOTAL SPENDING */}


     <div className="analytics-summary-card">


       <div className="analytics-icon">
            <Wallet size={21} />
       </div>
  <div>


    <span>
     TOTAL SPENDING
    </span>


    <h2>
     {formatCurrency(
           currentData.total
     )}
    </h2>


    <p className="positive-change">


     <TrendingDown
           size={14}
     />


     Based on recorded payments


    </p>


  </div>


</div>


{/* AVERAGE */}


<div className="analytics-summary-card">


  <div className="analytics-icon">
    <TrendingUp size={21} />
  </div>


  <div>


    <span>
     AVERAGE MONTHLY
    </span>


    <h2>
     {formatCurrency(
           currentData.average
     )}
    </h2>
    <p>
     Across the last{" "}
     {selectedPeriod} months
    </p>


  </div>


</div>


{/* TOP CATEGORY */}


<div className="analytics-summary-card">


  <div className="analytics-icon">
    <PieChart size={21} />
  </div>


  <div>


    <span>
     TOP CATEGORY
    </span>


    <h2>
     {topCategory.name}
    </h2>


    <p>
     {formatCurrency(
           topCategory.amount
     )}{" "}
     total spending
    </p>


  </div>


</div>


{/* POTENTIAL SAVINGS */}


<div className="analytics-summary-card">


  <div className="analytics-icon">
    <TrendingDown
        size={21}
      />
    </div>


    <div>


      <span>
        POTENTIAL SAVINGS
      </span>


      <h2>
        {formatCurrency(
             potentialSavings
        )}
      </h2>


      <p className="positive-change">


        <TrendingUp
             size={14}
        />


        Estimated yearly savings


      </p>


    </div>


  </div>


</section>


{/* MAIN GRID */}


<section className="analytics-main-grid">


  {/* SPENDING TREND */}


  <div className="analytics-card analytics-trend-card">


    <div className="analytics-card-header">


      <div>


        <p className="section-label">
         SPENDING TREND
   </p>


   <h2>
         Monthly subscription
         spending
   </h2>


  </div>


  <span className="trend-value">


   {formatCurrency(
         currentData.average
   )}{" "}
   avg


  </span>


</div>


<div className="spending-chart">


  {currentData.months.map(
   (month) => {


         const height =
           (month.value /
               maxValue) *
           100


         return (


           <div
               className="chart-column"
               key={`${month.name}-${month.year}`}
           >


               <div
                 className="chart-bar dynamic-chart-bar"
                 style={{
                      height: `${height}%`,
                 }}
                 title={`${month.name}: ${formatCurrency(
                      month.value
                  )}`}
                 />


                 <span>
                  {month.name}
                 </span>


               </div>


           )
     }
    )}


  </div>


</div>


{/* CATEGORY */}


<div className="analytics-card analytics-category-card">


  <div className="analytics-card-header">


    <div>


     <p className="section-label">
           CATEGORY BREAKDOWN
     </p>


     <h2>
           Where your money goes
     </h2>


    </div>


  </div>


  <div className="category-chart">


    <div className="donut-chart">


     <div className="donut-center">


           <strong>
               {formatCurrency(
              currentData.average
         )}
   </strong>


   <span>
         Monthly
   </span>


 </div>


</div>


<div className="category-legend">


 {categoryData.length >
 0 ? (


   categoryData.map(
         (category) => (


              <div
                  className="legend-item"
                  key={category.name}
              >


                  <span
                       className={`legend-color ${category.className}`}
                  />


                  <div>


                       <strong>
                         {category.name}
                       </strong>


                       <span>
                         {category.percentage}%
                       </span>


                  </div>


                  <b>
                       {formatCurrency(
                         category.amount
                       )}
                      </b>


                     </div>


                 )
             )


       ) : (


             <p>
                 No spending history
                 available yet.
             </p>


       )}


      </div>


    </div>


  </div>


</section>


{/* BOTTOM */}


<section className="analytics-bottom-grid">


  {/* EXPENSIVE */}


  <div className="analytics-card">


    <div className="analytics-card-header">


      <div>


       <p className="section-label">
             COST BREAKDOWN
       </p>


       <h2>
             Your most expensive
             subscriptions
       </h2>
  </div>


</div>


<div className="cost-list">


  {expensiveSubscriptions.length >
  0 ? (


   expensiveSubscriptions.map(
         (subscription) => (


             <div
                 className="cost-item"
                 key={subscription._id}
             >


                 <div className="cost-service">


                  <div className="cost-icon">


                       {subscription.name
                         ?.charAt(0)
                         ?.toUpperCase()}


                  </div>


                  <span>
                       {subscription.name}
                  </span>


                 </div>


                 <strong>


                  {formatCurrency(
                       subscription.amount
                  )}


                 </strong>


             </div>


         )
   )
    ) : (


     <p>
           No subscriptions found.
     </p>


    )}


  </div>


</div>


{/* AI */}


<div className="analytics-card analytics-ai-card">


  <div className="analytics-ai-icon">
    <TrendingDown
     size={22}
    />
  </div>


  <div>


    <p className="section-label">
     SPENDING INSIGHT
    </p>


    <h2>


     You could save{" "}


     {formatCurrency(
           potentialSavings
     )}{" "}


     yearly


    </h2>


    <p>


     Based on your current
     subscription spending.
                    Future AI analysis will
                    identify low-usage services
                    and personalised savings
                    opportunities.


                </p>


                <button
                    className="analytics-ai-button"
                    onClick={() =>
                         navigate("/insights")
                    }
                >


                    View AI insights


                    <ArrowUpRight
                         size={16}
                    />


                </button>


              </div>


        </div>


      </section>


     </div>
 )
}


export default Analytics