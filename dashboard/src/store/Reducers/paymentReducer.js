import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";


// End method

 export const get_seller_payment_details  = createAsyncThunk(
     'payment/get_seller_payment_details',
     async( sellerId,{rejectWithValue, fulfillWithValue}) => {
         
         try {              
             const {data} = await api.get(`/payment/seller-payment-details/${sellerId}`,{withCredentials: true}) 
             
             return fulfillWithValue(data)
         } catch (error) {
             // console.log(error.response?.data)
             return rejectWithValue(error.response?.data ?? { error: error.message, message: error.message })
         }
     }
 )



// End method

 export const send_withdrawal_request  = createAsyncThunk(
     'payment/send_withdrawal_request',
     async( info,{rejectWithValue, fulfillWithValue}) => {
         
         try {              
             const {data} = await api.post(`/payment/withdrowal-request`,info,{withCredentials: true})            
             return fulfillWithValue(data)
         } catch (error) {
             // console.log(error.response?.data)
             return rejectWithValue(error.response?.data ?? { error: error.message, message: error.message })
         }
     }
 )

// End method

export const paymentReducer = createSlice({
    name: 'payment',
    initialState:{
        successMessage :  '',
        errorMessage : '',
        loader: false,
        pendingWithdraws : [],
        successWithdraws: [],
        totalAmount: 0,
        withdrawAmount: 0,
        pendingAmount: 0,
        availableAmount: 0      
    },
    reducers : {

        messageClear : (state,_) => {
            state.errorMessage = ""
            state.successMessage = ""
        }

    },
    extraReducers: (builder) => {
        builder

        .addCase(get_seller_payment_details.fulfilled, (state, { payload }) => {
            state.pendingWithdraws = payload.pendingWithdraws;
            state.successWithdraws = payload.successWithdraws;
            state.totalAmount = payload.totalAmount;
            state.withdrawAmount = payload.withdrawAmount;
            state.pendingAmount = payload.pendingAmount;
            state.availableAmount = payload.availableAmount;
        })

        .addCase(send_withdrawal_request.pending, (state, { payload }) => {
            state.loader = true  
        })
        .addCase(send_withdrawal_request.rejected, (state, { payload }) => {
            state.loader = false  
            state.errorMessage = payload.message; 
        })
        .addCase(send_withdrawal_request.fulfilled, (state, { payload }) => {
            state.loader = false  
            state.successMessage = payload.message; 
            state.pendingWithdraws = [...state.pendingWithdraws,payload.withdrawal]; 
            state.availableAmount = state.availableAmount - payload.withdrowal.amount; 
            state.pendingAmount = payload.withdrowal.amount; 
        })
        

    }

})
export const {messageClear} = paymentReducer.actions
export default paymentReducer.reducer