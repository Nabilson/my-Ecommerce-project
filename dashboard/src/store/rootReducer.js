import authReducer from "./Reducers/authReducer";
import categoryReducer from "./Reducers/categoryReducer";
import productReducer from "./Reducers/productReducer";
import sellerReducer from "./Reducers/sellerReducer";
import orderReducer from "./Reducers/orderReducer";
import PaymentReducer from "./Reducers/PaymentReducer";

const rootReducer = {
	auth: authReducer,
	category: categoryReducer,
	product: productReducer,
	seller: sellerReducer,
//	chat: chatReducer,
	order: orderReducer,
	payment: PaymentReducer
} 
export default rootReducer; 
