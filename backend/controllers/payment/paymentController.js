const sellerModel = require ('../../models/sellerModel')
const stripeModel = require ('../../models/stripeModel')

const sellerWallet = require ('../../models/sellerWallet')
const withdrawRequest = require ('../../models/withdrawRequest')

const {v4: uuidv4} = require('uuid')
const { responseReture } = require('../../utilities/response')
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)

class paymentController{

create_stripe_connect_account = async(req, res) => {

	const {id} = req
	const uid = uuidv4()

	try{
		const stripeInfo = await stripeModel.findOne({sellerId: id})

		if (stripeInfo){
			await stripeModel.deleteOne({ sellerId: id})
			const account = await stripe.accounts.create({type: 'express'})

			const accountLink = await stripe.accountLinks.create({
				account: account.id, 
				refresh_url: 'http://localhost:5173/refresh',
				return_url: `http://localhost:5173/success?activeCode=${uid}`,
				type: 'account_onboarding'
			})
			await stripeModel.create({
				sellerId: id,
				stripeId: account.id,
				code: uid
			})
			responseReture(res, 201, {url:accountLink.url  })
		}
		else{
			const account = await stripe.accounts.create({type: 'express'})

			const accountLink = await stripe.accountLinks.create({
				account: account.id, 
				refresh_url: 'http://localhost:5173/refresh',
				return_url: `http://localhost:5173/success?activeCode=${uid}`,
				type: 'account_onboarding'
			})
			await stripeModel.create({
				sellerId: id,
				stripeId: account.id,
				code: uid
			})
			responseReture(res, 201, {url:accountLink.url  })
		}

	}  catch (error){
		console.log('Stripe connect account error' + error.message)
		responseReture(res, 500, { error: 'Failed to create Stripe account' })
	}

 }

 // End Method

 active_stripe_connect_account = async (req, res) => {
 	const {activeCode} = req.params 
 	const {id} = req

 	try{
 		const userStripeInfo = await stripeModel.findOne({ code: activeCode })

 		if (userStripeInfo){
 			await sellerModel.findByIdAndUpdate(id,{
 				payment: 'active'

 			})
 			responseReture(res, 200, {message: 'payment Active'})
 		}else {
 			responseReture(res, 404, {message: 'payment Active Fails'})
 		}



 	}catch(error){
 		responseReture(res, 500, {message: 'Internal Server Error'})
 	}

 }

// End Method

 sumAmount = (data) => {
 	let sum=0;
 	for(let i=0; i<data.length; i++){
 		sum = sum + data[i].amount;
 	}
 	return sum
 }


// End Method

 get_seller_payment_details = async (req, res) => {
 	const {sellerId} = req.params

 	try{
 		const payments = await sellerWallet.find({sellerId})

 		const pendingWithdraws = await withdrawRequest.find({
 			$and: [
 				{
 					sellerId: {
 						$eq: sellerId
 					}
 				},
 				{
 					status: {
 						$eq: 'pending'
 					}
 				}
 			]
 		})

 		const successWithdraws = await withdrawRequest.find({
 			$and: [
 				{
 					sellerId: {
 						$eq: sellerId
 					}
 				},
 				{
 					status: {
 						$eq: 'success'
 					}
 				}
 			]
 		})

 		const pendingAmount = this.sumAmount(pendingWithdraws)
 		const withdrawAmount = this.sumAmount(successWithdraws)
 		const totalAmount = this.sumAmount(payments)

 		let availableAmount = 0;

 		if(totalAmount > 0){
 			availableAmount = totalAmount - (pendingAmount + withdrawAmount)
 		}

 		responseReture(res,200, {
 			totalAmount,
 			pendingAmount,
 			withdrawAmount,
 			availableAmount,
 			pendingWithdraws,
 			successWithdraws

 		})

 	}catch(error){
 		console.log(error.message)
 	}
 }

 // End Method

 withdrawal_request = async (req,res) => {
 	const {amount,sellerId} = req.body

        try {
            const withdrowal = await withdrowRequest.create({
                sellerId,
                amount: parseInt(amount)
            })
            responseReturn(res, 200,{ withdrowal, message: 'Withdrowal Request Send'})
        } catch (error) {
            responseReturn(res, 500,{ message: 'Internal Server Error'})
        }
 }

}



module.exports = new paymentController()