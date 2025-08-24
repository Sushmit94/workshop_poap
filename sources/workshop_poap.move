module workshop::poap {
    use sui::object::{Self, UID, new};
    use sui::tx_context::{Self, sender};
    use sui::transfer;
    use sui::table::{Self, Table};

    /// Shared object representing an event that people can claim a badge from
    public struct Event has key {
        id: UID,
        admin: address,
        max_supply: u64,
        minted: u64,
        claimed: Table<address, bool>,
    }

    /// The claimable badge (NFT-like object)
    public struct Badge has key {
        id: UID,
        event_id: address,
        seq: u64,
    }

    /// Organizer creates a shared event with a cap
    public fun create_event(max_supply: u64, ctx: &mut TxContext) {
        let e = Event {
            id: new(ctx),
            admin: sender(ctx),
            max_supply,
            minted: 0,
            claimed: sui::table::new(ctx),
        };
        // Make the Event shared so anyone can pass it to `claim`
        transfer::share_object(e);
    }

    /// Anyone can claim exactly one badge per address until supply runs out
    public fun claim(event: &mut Event, ctx: &mut TxContext) {
        let addr = sender(ctx);

        // Already claimed?
        if (sui::table::contains(&event.claimed, addr)) {
            abort 1; // EAlreadyClaimed
        };

        // Supply check
        assert!(event.minted < event.max_supply, 2); // EOutOfSupply

        // Mark claimed
        sui::table::add(&mut event.claimed, addr, true);

        // Mint badge
        let b = Badge {
            id: new(ctx),
            event_id: sui::object::id_to_address(&sui::object::id(event)),
            seq: event.minted,
        };
        event.minted = event.minted + 1;

        // Send to claimer
        transfer::transfer(b, addr);
    }
}