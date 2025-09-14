import React from 'react'
import './Offers.css'
import exclusive_image from '../Assets/exclusive_image.png'

export const Offers = () => {
  return (
    <div className='offers'>

        <div className="offers-left">
            <h1>Exclusively</h1>
            <h1>For You</h1>
            <p>On our best products</p>
            <button>View Delights</button>


        </div>
        <div className="offers-right">
            <img src={exclusive_image} alt="" />


        </div>
    </div>
  )
}
