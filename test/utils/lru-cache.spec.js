const chai = require('chai');

const { expect } = chai;

const sinon = require('sinon');

const { default: sinonChai } = require('sinon-chai');

chai.use(sinonChai);

const { LruCache } = require('../../rules/utils/lru-cache');


describe('utils/lru-cache', function() {

  let compute;

  beforeEach(function() {
    compute = sinon.spy(key => `value of ${ key }`);
  });


  it('should compute missing value', function() {

    // given
    const cache = new LruCache(2);

    // when
    const value = cache.get('a', compute);

    // then
    expect(value).to.eql('value of a');
    expect(compute).to.have.been.calledOnceWith('a');
  });


  it('should return cached value', function() {

    // given
    const cache = new LruCache(2);

    cache.get('a', compute);

    // when
    const value = cache.get('a', compute);

    // then
    expect(value).to.eql('value of a');
    expect(compute).to.have.been.calledOnce;
  });


  it('should cache falsy value', function() {

    // given
    const cache = new LruCache(2);

    const computeFalse = sinon.spy(() => false);

    cache.get('a', computeFalse);

    // when
    const value = cache.get('a', computeFalse);

    // then
    expect(value).to.be.false;
    expect(computeFalse).to.have.been.calledOnce;
  });


  it('should keep <limit> most recently used values', function() {

    // given
    const cache = new LruCache(2);

    [ 'a', 'b', 'c', 'a', 'd' ].forEach(key => cache.get(key, compute));

    compute.resetHistory();

    // when
    cache.get('a', compute);
    cache.get('d', compute);

    // then
    expect(compute).not.to.have.been.called;
  });


  it('should drop least recently used values', function() {

    // given
    const cache = new LruCache(2);

    [ 'a', 'b', 'c', 'd', 'e' ].forEach(key => cache.get(key, compute));

    compute.resetHistory();

    // when
    cache.get('a', compute);

    // then
    expect(compute).to.have.been.calledOnceWith('a');
  });


  it('should compute each value once when reading <limit> values in a cycle', function() {

    // given
    const cache = new LruCache(3);

    // when
    for (let i = 0; i < 5; i++) {
      [ 'a', 'b', 'c' ].forEach(key => cache.get(key, compute));
    }

    // then
    expect(compute).to.have.been.calledThrice;
  });

});
