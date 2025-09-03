// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.9;

contract Dappazon {
    // string public name = "Dappzon";
    address public owner;

    struct Item {
        uint256 id;
        string name;
        string category;
        string image;
        uint256 cost;
        uint256 rating;
        uint256 stock;

    }

    struct Order {
        uint256 time;
        Item item;
    }




    mapping(uint256 =>Item) public items;
    mapping(address=>uint256) public orderCount;
    mapping(address=>mapping(uint256=>Order))public orders;

    event List(string name,uint256 cost,uint256 quantity);
    event Buy(address buyer , uint256 orderId , uint256 itemId);

    modifier onlyOwner(){        
        require(msg.sender == owner,"only owner can list the product"
        );
        _;
    }

    constructor() {
        owner = msg.sender;
    }


    //list product
    function list(
        uint256 _id,
        string memory _name,
        string memory _category,
        string memory _image,
        uint256 _cost,
        uint256 _rating,
        uint256 _stock

    ) public onlyOwner {  
        
        
        //careting item struct only remain till func execution
        Item memory item = Item(
            _id,_name, _category,
            _image, _cost,_rating,_stock
        );

        //Save Item struct to blockchain
        items[_id] = item;
        //emit an event
        emit List(_name,_cost,_stock);

    }

    //buy product
    function buy(uint256 _id) public payable{
        //receive Crypto
        Item memory item = items[_id];
        
        require(msg.value>=item.cost,"insufficient price");

        //create an order
        Order memory order  = Order(block.timestamp,item);
        orderCount[msg.sender]++;
        orders[msg.sender][orderCount[msg.sender]]=order;


        //save order to chain

        //subtract stock
        items[_id].stock =item.stock-1;

        //Emit event
        emit Buy(msg.sender, orderCount[msg.sender], item.id);
    }


    //withdraw funds

    function withdraw() public onlyOwner {
    (bool success,) = owner.call{value: address(this).balance}("");
    require(success, "Withdraw failed");
    }

}
